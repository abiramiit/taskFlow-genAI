import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  CheckSquare,
  Square,
  Clock,
  Loader2,
  Save,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import * as aiService from '../services/aiService';
import * as taskService from '../services/taskService';
import { useToast } from '../context/ToastContext';
import { PRIORITIES, extractErrorMessage } from '../utils/taskUtils';
import PriorityBadge from '../components/PriorityBadge';

const SAMPLE_GOALS = [
  'Prepare for my full stack developer interview.',
  'Launch a personal portfolio website in 2 weeks.',
  'Organize and study for final database systems exam.',
];

export default function AiBreakdownPage() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [goal, setGoal] = useState('');
  const [context, setContext] = useState('');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [goalSummary, setGoalSummary] = useState('');
  const [generatedTasks, setGeneratedTasks] = useState([]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!goal.trim() || goal.trim().length < 3) {
      setError('Please enter a goal (at least 3 characters).');
      return;
    }

    setGenerating(true);
    setError('');
    try {
      const data = await aiService.generateBreakdown({
        goal: goal.trim(),
        context: context.trim(),
      });
      setGoalSummary(data.goalSummary || '');
      setGeneratedTasks(
        (data.tasks || []).map((task, idx) => ({
          ...task,
          localId: `${Date.now()}-${idx}`,
          selected: true,
          dueDate: '',
        }))
      );
      toast.success('AI generated actionable tasks! Review and confirm before saving.');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to generate task breakdown');
      setError(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const toggleSelect = (localId) => {
    setGeneratedTasks((prev) =>
      prev.map((t) => (t.localId === localId ? { ...t, selected: !t.selected } : t))
    );
  };

  const updateGeneratedField = (localId, field, value) => {
    setGeneratedTasks((prev) =>
      prev.map((t) => (t.localId === localId ? { ...t, [field]: value } : t))
    );
  };

  const selectedCount = generatedTasks.filter((t) => t.selected).length;

  const setAllSelected = (selected) => {
    setGeneratedTasks((prev) => prev.map((t) => ({ ...t, selected })));
  };

  const handleSaveSelected = async () => {
    const selectedTasks = generatedTasks.filter((t) => t.selected);
    if (selectedTasks.length === 0) {
      toast.error('Select at least one task to save.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = selectedTasks.map((t) => ({
        title: t.title.trim(),
        description: t.description.trim(),
        priority: t.priority,
        status: 'Pending',
        estimatedTime: t.estimatedTime,
        dueDate: t.dueDate || null,
      }));
      await taskService.createTasksBulk(payload);
      toast.success(`${payload.length} task(s) saved to your workspace!`);
      navigate('/tasks');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to save selected tasks');
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Goal Input Card */}
      <div className="card p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AI Goal Breakdown</h2>
            <p className="text-sm text-slate-500">
              Enter a large goal and Gemini will generate smaller actionable tasks with priorities
              and time estimates. Nothing is saved until you review and confirm.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="mt-5 space-y-4">
          <div>
            <label htmlFor="goal" className="mb-1.5 block text-sm font-medium text-slate-700">
              What goal do you want to break down? *
            </label>
            <input
              id="goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder='e.g., "Prepare for my full stack developer interview."'
              className="input-field"
              required
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLE_GOALS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setGoal(sample)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="context" className="mb-1.5 block text-sm font-medium text-slate-700">
              Additional context or timeline (optional)
            </label>
            <input
              id="context"
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g., I have 10 days and 2 hours per evening focusing on MERN stack."
              className="input-field"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={generating} className="btn-primary">
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {generating ? 'Generating Breakdown...' : 'Generate Action Plan'}
            </button>
          </div>
        </form>
      </div>

      {/* Review Generated Tasks */}
      {generatedTasks.length > 0 && (
        <div className="card space-y-5 p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-semibold text-slate-900">
                  Review Suggested Tasks ({selectedCount} of {generatedTasks.length} selected)
                </h3>
              </div>
              {goalSummary && <p className="mt-1 text-sm text-slate-600">{goalSummary}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAllSelected(true)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => setAllSelected(false)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Deselect All
              </button>
              <button
                type="button"
                onClick={handleSaveSelected}
                disabled={saving || selectedCount === 0}
                className="btn-primary"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : `Save Selected (${selectedCount})`}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {generatedTasks.map((task) => (
              <div
                key={task.localId}
                className={`rounded-xl border p-4 transition-all ${
                  task.selected
                    ? 'border-indigo-200 bg-indigo-50/20'
                    : 'border-slate-200 bg-slate-50/60 opacity-70'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleSelect(task.localId)}
                    className="mt-1 shrink-0 text-indigo-600 hover:text-indigo-700"
                    aria-label={task.selected ? 'Deselect task' : 'Select task'}
                  >
                    {task.selected ? (
                      <CheckSquare className="h-5 w-5" />
                    ) : (
                      <Square className="h-5 w-5 text-slate-400" />
                    )}
                  </button>

                  <div className="flex-1 space-y-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <input
                        type="text"
                        value={task.title}
                        onChange={(e) =>
                          updateGeneratedField(task.localId, 'title', e.target.value)
                        }
                        className="input-field font-semibold"
                        aria-label="Task title"
                      />
                      <div className="flex shrink-0 items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          <Clock className="h-3 w-3" />
                          {task.estimatedTime}
                        </span>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={task.description}
                      onChange={(e) =>
                        updateGeneratedField(task.localId, 'description', e.target.value)
                      }
                      className="input-field resize-none text-xs"
                      aria-label="Task description"
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-500">
                          Priority
                        </label>
                        <select
                          value={task.priority}
                          onChange={(e) =>
                            updateGeneratedField(task.localId, 'priority', e.target.value)
                          }
                          className="input-field py-1.5 text-xs"
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-500">
                          Estimated Time
                        </label>
                        <input
                          type="text"
                          value={task.estimatedTime}
                          onChange={(e) =>
                            updateGeneratedField(task.localId, 'estimatedTime', e.target.value)
                          }
                          className="input-field py-1.5 text-xs"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-500">
                          Due Date (optional)
                        </label>
                        <input
                          type="date"
                          value={task.dueDate}
                          onChange={(e) =>
                            updateGeneratedField(task.localId, 'dueDate', e.target.value)
                          }
                          className="input-field py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
