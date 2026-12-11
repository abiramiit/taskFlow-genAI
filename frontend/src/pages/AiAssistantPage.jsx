import { useState } from 'react';
import { Bot, Send, User, Loader2, ShieldCheck, Plus, Check } from 'lucide-react';
import * as aiService from '../services/aiService';
import * as taskService from '../services/taskService';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../utils/taskUtils';
import PriorityBadge from '../components/PriorityBadge';

const QUICK_PROMPTS = [
  'What should I complete today?',
  'How should I organize my pending tasks?',
  'Break my interview preparation into smaller steps.',
  'Which tasks should I focus on first?',
];

export default function AiAssistantPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am your TaskFlow AI Productivity Assistant. I read your live task list from MongoDB to give personalized advice on priorities, deadlines, and planning—and I will never create, edit, or delete tasks without your explicit confirmation.',
      suggestedTasks: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [savedKeys, setSavedKeys] = useState({});
  const [savingKey, setSavingKey] = useState('');

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const data = await aiService.sendAssistantMessage({
        message: trimmed,
        history: nextHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          suggestedTasks: data.suggestedTasks || [],
          taskContextCount: data.taskContextCount,
        },
      ]);
    } catch (err) {
      const msg = extractErrorMessage(err, 'AI assistant could not respond');
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `Unable to process request: ${msg}`,
          isError: true,
          suggestedTasks: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleConfirmAddSuggestedTask = async (msgId, idx, task) => {
    const key = `${msgId}-${idx}`;
    setSavingKey(key);
    try {
      await taskService.createTask({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: 'Pending',
      });
      setSavedKeys((prev) => ({ ...prev, [key]: true }));
      toast.success(`Added "${task.title}" to your tasks`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not add task'));
    } finally {
      setSavingKey('');
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-4xl flex-col gap-4">
      {/* Safety / Context Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-900">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" />
          <span>
            Grounded in your live tasks from MongoDB. AI cannot modify or delete tasks automatically.
          </span>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={sending}
            onClick={() => sendMessage(prompt)}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Window */}
      <div className="card flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-violet-100 text-violet-700'
              }`}
            >
              {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            <div className={`max-w-[82%] space-y-3 ${msg.role === 'user' ? 'items-end' : ''}`}>
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : msg.isError
                      ? 'border border-rose-200 bg-rose-50 text-rose-700'
                      : 'border border-slate-200/80 bg-slate-50 text-slate-800'
                }`}
              >
                {msg.content}
              </div>

              {msg.suggestedTasks?.length > 0 && (
                <div className="space-y-2 rounded-xl border border-violet-200 bg-violet-50/40 p-3">
                  <p className="text-xs font-semibold text-violet-900">
                    Suggested Tasks (confirm individually to save)
                  </p>
                  {msg.suggestedTasks.map((task, idx) => {
                    const key = `${msg.id}-${idx}`;
                    const isSaved = Boolean(savedKeys[key]);
                    const isSaving = savingKey === key;

                    return (
                      <div
                        key={key}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                              {task.title}
                            </span>
                            <PriorityBadge priority={task.priority} />
                          </div>
                          {task.description && (
                            <p className="mt-1 text-xs text-slate-500">{task.description}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={isSaved || isSaving}
                          onClick={() => handleConfirmAddSuggestedTask(msg.id, idx, task)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isSaved
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60'
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Saved
                            </>
                          ) : isSaving ? (
                            'Saving...'
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              Add Task
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
            <span>Analyzing your tasks and preparing guidance...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="card flex items-center gap-2 p-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your schedule, priorities, or next steps..."
          className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || input.trim().length < 2}
          className="btn-primary"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
