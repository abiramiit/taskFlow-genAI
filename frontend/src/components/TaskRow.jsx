import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Circle, Clock, Pencil, Trash2 } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { getRelativeDueLabel, isTaskOverdue } from '../utils/dateUtils';
import { STATUSES } from '../utils/taskUtils';

export default function TaskRow({ task, onStatusChange, onDeleteClick, compact = false }) {
  const overdue = isTaskOverdue(task);
  const completed = task.status === 'Completed';

  return (
    <div className="group flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-all hover:border-indigo-200 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={() => onStatusChange(task._id, completed ? 'Pending' : 'Completed')}
          className={`mt-0.5 shrink-0 rounded-full transition-colors ${
            completed
              ? 'text-emerald-600 hover:text-emerald-700'
              : 'text-slate-300 hover:text-indigo-600'
          }`}
          title={completed ? 'Mark as Pending' : 'Mark as Completed'}
        >
          {completed ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/tasks/${task._id}/edit`}
              className={`truncate text-sm font-semibold transition-colors hover:text-indigo-600 ${
                completed ? 'text-slate-400 line-through' : 'text-slate-900'
              }`}
            >
              {task.title}
            </Link>
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>

          {!compact && task.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span
              className={`inline-flex items-center gap-1 ${
                overdue ? 'font-medium text-rose-600' : ''
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {getRelativeDueLabel(task)}
            </span>

            {task.estimatedTime && (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                {task.estimatedTime}
              </span>
            )}
          </div>
        </div>
      </div>

      {!compact && (
        <div className="flex items-center justify-end gap-2 sm:shrink-0">
          <select
            aria-label={`Change status for ${task.title}`}
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white focus:border-indigo-500 focus:outline-none"
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <Link
            to={`/tasks/${task._id}/edit`}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            title="Edit task"
          >
            <Pencil className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => onDeleteClick(task)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            title="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
