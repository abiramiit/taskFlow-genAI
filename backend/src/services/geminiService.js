import { GoogleGenAI } from '@google/genai';
import env from '../config/env.js';
import Task, { TASK_PRIORITIES } from '../models/Task.js';
import AppError from '../utils/AppError.js';

function getGeminiClient() {
  const key = (env.geminiApiKey || '').trim();
  if (!key || key === 'your_google_gemini_api_key_here') {
    throw new AppError(
      'Gemini API key is not configured. Please set a valid GEMINI_API_KEY in backend/.env.',
      503
    );
  }
  return new GoogleGenAI({ apiKey: key });
}

function handleGeminiError(error) {
  if (error instanceof AppError) {
    throw error;
  }
  const msg = error?.message || 'Failed to communicate with Gemini AI';
  const lower = msg.toLowerCase();
  if (lower.includes('billing') || lower.includes('free tier')) {
    throw new AppError(
      'Gemini API billing/tier issue: The Gemini API free tier is not available for this API key project. Enable billing in Google AI Studio or use a key from an eligible project.',
      403
    );
  }
  if (lower.includes('api key') || error?.status === 401 || error?.status === 403) {
    throw new AppError(
      'Invalid or unauthorized Gemini API key. Please verify GEMINI_API_KEY in backend/.env.',
      502
    );
  }
  if (error?.status === 429) {
    throw new AppError('Gemini API rate limit reached. Please try again in a moment.', 429);
  }
  throw new AppError(`AI service error: ${msg}`, 502);
}

function parseJsonResponse(text, fallbackMessage) {
  if (!text) {
    throw new AppError(fallbackMessage, 502);
  }
  try {
    return JSON.parse(text);
  } catch {
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      throw new AppError(fallbackMessage, 502);
    }
  }
}

/**
 * A. AI Task Breakdown
 * Breaks a high-level goal into actionable tasks for user review (never auto-saved).
 */
export async function generateTaskBreakdown({ goal, additionalContext = '' }) {
  const ai = getGeminiClient();

  const schema = {
    type: 'object',
    properties: {
      goalSummary: {
        type: 'string',
        description: 'Brief encouraging 1-2 sentence summary of the plan.',
      },
      tasks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Concise actionable task title (max 100 chars).' },
            description: {
              type: 'string',
              description: 'Clear 1-3 sentence actionable description of what to do.',
            },
            priority: {
              type: 'string',
              enum: TASK_PRIORITIES,
              description: 'Suggested priority level.',
            },
            estimatedTime: {
              type: 'string',
              description: 'Realistic time estimate such as "45 mins", "2 hours", or "1 day".',
            },
          },
          required: ['title', 'description', 'priority', 'estimatedTime'],
        },
      },
    },
    required: ['goalSummary', 'tasks'],
  };

  try {
    const prompt = [
      `Break down the following goal into 4 to 8 smaller, concrete, actionable tasks ordered logically.`,
      `Goal: "${goal}"`,
      additionalContext ? `Additional context/constraints: "${additionalContext}"` : '',
      `Each task should have a clear action-oriented title, helpful description, realistic priority (High, Medium, or Low), and estimated time.`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert productivity coach and technical project planner. Produce practical, well-scoped tasks.',
        responseMimeType: 'application/json',
        responseJsonSchema: schema,
        temperature: 0.4,
      },
    });

    const parsed = parseJsonResponse(
      response.text,
      'Gemini returned an unreadable breakdown format.'
    );

    const tasks = Array.isArray(parsed.tasks)
      ? parsed.tasks.map((item) => ({
          title: String(item.title || '').trim().slice(0, 160),
          description: String(item.description || '').trim().slice(0, 2000),
          priority: TASK_PRIORITIES.includes(item.priority) ? item.priority : 'Medium',
          estimatedTime: String(item.estimatedTime || '30 mins').trim().slice(0, 60),
        }))
      : [];

    if (tasks.length === 0) {
      throw new AppError('Gemini could not generate tasks for this goal. Try adding more detail.', 502);
    }

    return {
      goalSummary: String(parsed.goalSummary || '').trim(),
      tasks,
    };
  } catch (error) {
    handleGeminiError(error);
  }
}

/**
 * B. AI Priority Recommendation
 */
export async function recommendTaskPriority({ title, description = '', deadline = '' }) {
  const ai = getGeminiClient();

  const schema = {
    type: 'object',
    properties: {
      priority: {
        type: 'string',
        enum: TASK_PRIORITIES,
      },
      reason: {
        type: 'string',
        description: 'Clear explanation for why this priority fits urgency and impact.',
      },
      strategy: {
        type: 'string',
        description: 'Practical 2-3 sentence completion strategy for executing this task effectively.',
      },
    },
    required: ['priority', 'reason', 'strategy'],
  };

  try {
    const todayIso = new Date().toISOString().split('T')[0];
    const prompt = [
      `Today's date: ${todayIso}`,
      `Task title: "${title}"`,
      `Task description: "${description || 'No description provided'}"`,
      `Deadline: "${deadline || 'No deadline specified'}"`,
      `Recommend the most appropriate priority (High, Medium, or Low), explain the reasoning, and provide a concise completion strategy.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a pragmatic productivity strategist. Evaluate urgency, deadline proximity, and effort impact.',
        responseMimeType: 'application/json',
        responseJsonSchema: schema,
        temperature: 0.3,
      },
    });

    const parsed = parseJsonResponse(
      response.text,
      'Gemini returned an unreadable priority recommendation.'
    );

    return {
      priority: TASK_PRIORITIES.includes(parsed.priority) ? parsed.priority : 'Medium',
      reason: String(parsed.reason || '').trim(),
      strategy: String(parsed.strategy || '').trim(),
    };
  } catch (error) {
    handleGeminiError(error);
  }
}

/**
 * C. AI Description Generator
 */
export async function generateTaskDescription({ title, context = '' }) {
  const ai = getGeminiClient();

  const schema = {
    type: 'object',
    properties: {
      description: {
        type: 'string',
        description: 'Clear, structured, actionable task description (2-5 sentences or concise steps).',
      },
    },
    required: ['description'],
  };

  try {
    const prompt = [
      `Write a clear, actionable task description for the following task title.`,
      `Task title: "${title}"`,
      context ? `Additional context: "${context}"` : '',
      `Keep it concise, practical, and easy to follow without fluff.`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        systemInstruction:
          'You write crisp, practical task descriptions that clarify scope, key steps, and definition of done.',
        responseMimeType: 'application/json',
        responseJsonSchema: schema,
        temperature: 0.4,
      },
    });

    const parsed = parseJsonResponse(
      response.text,
      'Gemini returned an unreadable description.'
    );

    return {
      description: String(parsed.description || '').trim(),
    };
  } catch (error) {
    handleGeminiError(error);
  }
}

/**
 * D. AI Productivity Assistant
 * Uses the authenticated user's actual MongoDB tasks as read-only context.
 * Never directly creates, updates, or deletes tasks.
 */
export async function chatWithAssistant({ userId, userName, message, history = [] }) {
  const ai = getGeminiClient();

  const userTasks = await Task.find({ user: userId })
    .sort({ dueDate: 1, createdAt: -1 })
    .limit(60)
    .lean();

  const today = new Date();
  const startOfToday = new Date(today);
  startOfToday.setHours(0, 0, 0, 0);

  const taskSummaryLines =
    userTasks.length === 0
      ? ['The user currently has 0 tasks saved in their workspace.']
      : userTasks.map((t, index) => {
          const dueStr = t.dueDate
            ? new Date(t.dueDate).toISOString().split('T')[0]
            : 'No deadline';
          const isOverdue =
            t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < startOfToday;
          return `${index + 1}. [${t.status}] (${t.priority} priority) "${t.title}" | Due: ${dueStr}${
            isOverdue ? ' [OVERDUE]' : ''
          }${t.description ? ` | Details: ${t.description.slice(0, 140)}` : ''}`;
        });

  const statsSummary = {
    total: userTasks.length,
    completed: userTasks.filter((t) => t.status === 'Completed').length,
    inProgress: userTasks.filter((t) => t.status === 'In Progress').length,
    pending: userTasks.filter((t) => t.status === 'Pending').length,
    overdue: userTasks.filter(
      (t) => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < startOfToday
    ).length,
  };

  const recentHistory = Array.isArray(history)
    ? history
        .slice(-8)
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.content)
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${String(m.content).slice(0, 800)}`)
        .join('\n')
    : '';

  const schema = {
    type: 'object',
    properties: {
      reply: {
        type: 'string',
        description:
          'Helpful, personalized productivity advice grounded in the user task list. Use clear formatting with bullet points where helpful.',
      },
      suggestedTasks: {
        type: 'array',
        description:
          'Optional list of 0 to 4 new actionable tasks ONLY if the user explicitly asked for step suggestions or breakdown; otherwise empty array. Never claim these are already saved.',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            priority: { type: 'string', enum: TASK_PRIORITIES },
          },
          required: ['title', 'description', 'priority'],
        },
      },
    },
    required: ['reply', 'suggestedTasks'],
  };

  try {
    const prompt = [
      `Current date: ${today.toISOString().split('T')[0]}`,
      `User name: ${userName}`,
      `User task stats: Total=${statsSummary.total}, Completed=${statsSummary.completed}, In Progress=${statsSummary.inProgress}, Pending=${statsSummary.pending}, Overdue=${statsSummary.overdue}`,
      `User's current tasks:\n${taskSummaryLines.join('\n')}`,
      recentHistory ? `Recent conversation:\n${recentHistory}` : '',
      `Latest user message: "${message}"`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        systemInstruction:
          'You are TaskFlow AI, a personalized productivity assistant. Base every recommendation strictly on the user’s actual tasks provided in the prompt. Never fabricate tasks the user does not have, and never claim you deleted, updated, or created tasks—you can only advise or propose suggestedTasks for the user to confirm.',
        responseMimeType: 'application/json',
        responseJsonSchema: schema,
        temperature: 0.4,
      },
    });

    const parsed = parseJsonResponse(
      response.text,
      'Gemini returned an unreadable assistant response.'
    );

    const suggestedTasks = Array.isArray(parsed.suggestedTasks)
      ? parsed.suggestedTasks.slice(0, 5).map((item) => ({
          title: String(item.title || '').trim().slice(0, 160),
          description: String(item.description || '').trim().slice(0, 2000),
          priority: TASK_PRIORITIES.includes(item.priority) ? item.priority : 'Medium',
        }))
      : [];

    return {
      reply: String(parsed.reply || '').trim(),
      suggestedTasks,
      taskContextCount: userTasks.length,
    };
  } catch (error) {
    handleGeminiError(error);
  }
}
