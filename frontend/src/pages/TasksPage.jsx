import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Plus, Search, Filter, Sparkles } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { PRIORITIES, STATUSES, extractErrorMessage } from '../utils/taskUtils';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import TaskRow from '../components/TaskRow';
import ConfirmModal from '../components/ConfirmModal';
import QuickAddTaskModal from '../components/QuickAddTaskModal';

export default function TasksPage() {
  const { toast } = useToast();
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);

  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const { tasks, loading, error, setFilters, reloadTasks, changeStatus, removeTask } = useTasks({});

  useEffect(() => {
    setFilters({
      search: debouncedSearch.trim(),
      status: statusFilter,
      priority: priorityFilter,
      overdue: overdueOnly ? 'true' : '',
      sortBy,
    });
  }, [debouncedSearch, statusFilter, priorityFilter, overdueOnly, sortBy, setFilters]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await changeStatus(taskId, newStatus);
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update task status'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await removeTask(taskToDelete._id);
      toast.success('Task deleted');
      setTaskToDelete(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete task'));
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setStatusFilter('');
    setPriorityFilter('');
    setOverdueOnly(false);
    setSortBy('newest');
  };

  const hasActiveFilters = Boolean(searchInput || statusFilter || priorityFilter || overdueOnly);

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Your Tasks</h2>
          <p className="text-sm text-slate-500">
            Manage, filter, prioritize, and track all your personal tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => setQuickAddOpen(true)} className="btn-secondary">
            <Plus className="h-4 w-4" />
            Quick Add
          </button>
          <Link to="/tasks/new" className="btn-primary">
            <Sparkles className="h-4 w-4" />
            Create with AI
          </Link>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search tasks by title or description..."
              className="input-field pl-10"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority (High–Low)</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 md:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={overdueOnly}
                onChange={(e) => setOverdueOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Overdue only
            </label>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Task List */}
      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : error ? (
        <div className="card border-rose-200 bg-rose-50 p-6 text-rose-700">
          <p className="font-semibold">Could not load tasks</p>
          <p className="mt-1 text-sm">{error}</p>
          <button type="button" onClick={() => reloadTasks()} className="btn-secondary mt-4">
            Retry
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={hasActiveFilters ? Filter : CheckSquare}
          title={hasActiveFilters ? 'No matching tasks found' : 'Your task list is empty'}
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'Create your first task manually or use AI Breakdown to plan a big goal.'
          }
          action={
            hasActiveFilters ? (
              <button type="button" onClick={resetFilters} className="btn-secondary">
                Clear Filters
              </button>
            ) : (
              <Link to="/tasks/new" className="btn-primary">
                <Plus className="h-4 w-4" />
                Create First Task
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-500">
            Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          </p>
          {tasks.map((task) => (
            <TaskRow
              key={task._id}
              task={task}
              onStatusChange={handleStatusChange}
              onDeleteClick={(selected) => setTaskToDelete(selected)}
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete task"
        message={`Are you sure you want to permanently delete "${taskToDelete?.title}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />

      <QuickAddTaskModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onCreated={() => reloadTasks()}
      />
    </div>
  );
}
