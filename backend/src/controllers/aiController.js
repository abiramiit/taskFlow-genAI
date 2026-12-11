import * as geminiService from '../services/geminiService.js';
import AppError from '../utils/AppError.js';

/**
 * POST /api/ai/breakdown
 */
export async function breakdownGoal(req, res, next) {
  try {
    const { goal, context } = req.body;
    if (!goal || typeof goal !== 'string' || goal.trim().length < 3) {
      return next(new AppError('Please enter a goal (at least 3 characters)', 400));
    }

    const result = await geminiService.generateTaskBreakdown({
      goal: goal.trim(),
      additionalContext: typeof context === 'string' ? context.trim() : '',
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/ai/priority
 */
export async function recommendPriority(req, res, next) {
  try {
    const { title, description, deadline } = req.body;
    if (!title || typeof title !== 'string' || title.trim().length < 2) {
      return next(new AppError('Please provide a task title (at least 2 characters)', 400));
    }

    const result = await geminiService.recommendTaskPriority({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      deadline: typeof deadline === 'string' ? deadline.trim() : '',
    });

    return res.status(200).json({
      success: true,
      recommendation: result,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/ai/description
 */
export async function generateDescription(req, res, next) {
  try {
    const { title, context } = req.body;
    if (!title || typeof title !== 'string' || title.trim().length < 2) {
      return next(new AppError('Please provide a task title (at least 2 characters)', 400));
    }

    const result = await geminiService.generateTaskDescription({
      title: title.trim(),
      context: typeof context === 'string' ? context.trim() : '',
    });

    return res.status(200).json({
      success: true,
      description: result.description,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/ai/chat
 */
export async function chatAssistant(req, res, next) {
  try {
    const { message, history } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length < 2) {
      return next(new AppError('Please enter a question or prompt', 400));
    }

    const result = await geminiService.chatWithAssistant({
      userId: req.user._id,
      userName: req.user.name,
      message: message.trim(),
      history,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}
