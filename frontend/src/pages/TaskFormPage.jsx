import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save, Sparkles, Wand2, ShieldAlert } from 'lucide-react';
import * as taskService from '../services/taskService';
import * as aiService from '../services/aiService';
import { useToast } from '../context/ToastContext';
import { PRIORITIES, STATUSES, extractErrorMessage } from '../utils/taskUtils';
import { toDateInputValue } from '../utils/dateUtils';
import LoadingSpinner from '../components/LoadingSpinner';
import PriorityBadge from '../components/PriorityBadge';

export default function TaskFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '',
    estimatedTime: '',
  });

  const [loadingTask, setLoadingTask] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [aiDescLoading, setAiDescLoading] = useState(false);
  const [aiPriorityLoading, setAiPriorityLoading] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [error, setError] = useState('');
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    async function load() {
      try {
        const data = await taskService.fetchTaskById(id);
        if (!active) return;
        const task = data.task;
        setForm({
          title: task.title || '',
          description: task.description || '',
          priority: task.priority || 'Medium',
          status: task.status || 'Pending',
          dueDate: toDateInputValue(task.dueDate),
          estimatedTime: task.estimatedTime || '',
        });
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Unable to load task details'));
      } finally {
        if (active) setLoadingTask(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerateDescription = async () => {
    if (!form.title.trim() || form.title.trim().length < 2) {
      setAiError('Please enter a task title first so Gemini can write a description.');
      return;
    }
    setAiError('');
    setAiDescLoading(true);
    try {
      const data = await aiService.generateDescription({
        title: form.title.trim(),
        context: form.dueDate ? `Target deadline: ${form.dueDate}` : '',
      });
      setForm((prev) => ({ ...prev, description: data.description }));
      toast.success('Description generated! Review and edit it before saving.');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to generate AI description');
      setAiError(msg);
      toast.error(msg);
    } finally {
      setAiDescLoading(false);
    }
  };

  const handleRecommendPriority = async () => {
    if (!form.title.trim() || form.title.trim().length < 2) {
      setAiError('Please enter a task title first to get a priority recommendation.');
      return;
    }
    setAiError('');
    setAiPriorityLoading(true);
    try {
      const data = await aiService.recommendPriority({
        title: form.title.trim(),
        description: form.description.trim(),
        deadline: form.dueDate,
      });
      setRecommendation(data.recommendation);
      toast.success('AI priority recommendation ready!');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to get AI priority recommendation');
      setAiError(msg);
      toast.error(msg);
    } finally {
      setAiPriorityLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || form.title.trim().length < 2) {
      setError('Task title must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        status: form.status,
        dueDate: form.dueDate || null,
        estimatedTime: form.estimatedTime.trim(),
      };

      if (isEdit) {
        await taskService.updateTask(id, payload);
        toast.success('Task updated successfully');
      } else {
        await taskService.createTask(payload);
        toast.success('Task created successfully');
      }
      navigate('/tasks');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save task'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingTask) {
    return <LoadingSpinner label="Loading task..." />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Tasks
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <form onSubmit={handleSubmit} className="card space-y-5 p-6 lg:col-span-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEdit ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-sm text-slate-500">
              Fill in your task details or use Gemini AI tools to assist you.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-slate-700">
              Task Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Build REST API authentication middleware"
              className="input-field"
            />
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="description" className="block text-sm font-medium text-slate-700">
                Description
              </label>
              <button
                type="button"
                onClick={handleGenerateDescription}
                disabled={aiDescLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100 disabled:opacity-60"
              >
                {aiDescLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                {aiDescLoading ? 'Generating...' : 'Generate Description with AI'}
              </button>
            </div>
            <textarea
              id="description"
              name="description"
              rows={5}
              value={form.description}
              onChange={handleChange}
              placeholder="Add steps, acceptance criteria, or notes. You can edit AI-generated text before saving."
              className="input-field resize-y"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="priority" className="mb-1.5 block text-sm font-medium text-slate-700">
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="input-field"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-slate-700">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                className="input-field"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dueDate" className="mb-1.5 block text-sm font-medium text-slate-700">
                Due Date
              </label>
              <input
                id="dueDate"
                name="dueDate"
                type="date"
                value={form.dueDate}
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label
                htmlFor="estimatedTime"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Estimated Time (optional)
              </label>
              <input
                id="estimatedTime"
                name="estimatedTime"
                type="text"
                value={form.estimatedTime}
                onChange={handleChange}
                placeholder="e.g., 1.5 hours"
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Link to="/tasks" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="btn-primary">
              <Save className="h-4 w-4" />
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>

        {/* AI Priority Advisor Panel */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  AI Priority Advisor
                </h3>
                <p className="text-xs text-slate-500">Powered by Google Gemini</p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              Submit your task title, description, and deadline to get an AI-backed priority level
              and completion strategy.
            </p>

            <button
              type="button"
              onClick={handleRecommendPriority}
              disabled={aiPriorityLoading}
              className="btn-violet mt-4 w-full"
            >
              {aiPriorityLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {aiPriorityLoading ? 'Analyzing task...' : 'Recommend Priority'}
            </button>

            {aiError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {recommendation && (
              <div className="mt-4 space-y-3 rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Suggested Priority
                  </span>
                  <PriorityBadge priority={recommendation.priority} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700">Reasoning</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {recommendation.reason}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700">Completion Strategy</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {recommendation.strategy}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, priority: recommendation.priority }));
                    toast.info(`Applied ${recommendation.priority} priority to form`);
                  }}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-50"
                >
                  Apply {recommendation.priority} Priority
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
