import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ListTodo,
  TrendingUp,
  Plus,
  Sparkles,
  ArrowRight,
  Bot,
} from 'lucide-react';
import * as dashboardService from '../services/dashboardService';
import * as taskService from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../utils/taskUtils';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import TaskRow from '../components/TaskRow';
import QuickAddTaskModal from '../components/QuickAddTaskModal';

function DistributionBar({ label, count, total, barColor }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-xs font-medium text-slate-500">
          {count} ({pct}%)
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const loadStats = useCallback(async () => {
    setError('');
    try {
      const data = await dashboardService.fetchDashboardStats();
      setStats(data.stats);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard statistics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleToggleStatus = async (taskId, newStatus) => {
    try {
      await taskService.updateTaskStatus(taskId, newStatus);
      toast.success(`Task marked as ${newStatus}`);
      loadStats();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update task status'));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your productivity overview..." />;
  }

  if (error) {
    return (
      <div className="card border-rose-200 bg-rose-50 p-6 text-rose-700">
        <p className="font-semibold">Unable to load dashboard</p>
        <p className="mt-1 text-sm">{error}</p>
        <button type="button" onClick={loadStats} className="btn-secondary mt-4">
          Retry
        </button>
      </div>
    );
  }

  const total = stats?.totalTasks ?? 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="card flex flex-col justify-between gap-4 bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
            Productivity Overview
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="mt-1 text-sm text-indigo-100">
            {total === 0
              ? 'Add your first task or let Gemini break down a big goal for you.'
              : `You have completed ${stats.completedTasks} of ${total} tasks (${stats.completionPercentage}%).`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition-all hover:bg-indigo-50"
          >
            <Plus className="h-4 w-4" />
            Quick Add Task
          </button>
          <Link
            to="/ai/breakdown"
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/25"
          >
            <Sparkles className="h-4 w-4" />
            AI Breakdown
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          subtitle="All saved tasks"
          icon={ListTodo}
          accent="indigo"
        />
        <StatCard
          title="Completed"
          value={stats.completedTasks}
          subtitle="Finished tasks"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Pending"
          value={stats.pendingTasks}
          subtitle={`${stats.inProgressTasks} in progress`}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Overdue"
          value={stats.overdueTasks}
          subtitle={stats.overdueTasks > 0 ? 'Needs attention' : 'All on track'}
          icon={AlertTriangle}
          accent="rose"
        />
        <StatCard
          title="Completion Rate"
          value={`${stats.completionPercentage}%`}
          subtitle="Overall progress"
          icon={TrendingUp}
          accent="violet"
        />
      </div>

      {/* Completion Progress & Distributions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-900">Completion Progress</h3>
          <p className="mt-1 text-xs text-slate-500">
            Percentage of your tasks marked as completed
          </p>

          <div className="mt-6">
            <div className="flex items-end justify-between">
              <span className="text-4xl font-bold tracking-tight text-indigo-600">
                {stats.completionPercentage}%
              </span>
              <span className="text-sm font-medium text-slate-500">
                {stats.completedTasks} / {stats.totalTasks} done
              </span>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500"
                style={{ width: `${stats.completionPercentage}%` }}
              />
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
              <Bot className="h-4 w-4 text-violet-600" />
              <span>Need help prioritizing?</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Ask the AI Productivity Assistant what to tackle first based on your live tasks.
            </p>
            <Link
              to="/ai/assistant"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Open AI Assistant
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-900">Priority Distribution</h3>
          <p className="mt-1 text-xs text-slate-500">Breakdown across urgency levels</p>
          <div className="mt-6 space-y-4">
            <DistributionBar
              label="High Priority"
              count={stats.priorityDistribution?.High ?? 0}
              total={total}
              barColor="bg-rose-500"
            />
            <DistributionBar
              label="Medium Priority"
              count={stats.priorityDistribution?.Medium ?? 0}
              total={total}
              barColor="bg-amber-500"
            />
            <DistributionBar
              label="Low Priority"
              count={stats.priorityDistribution?.Low ?? 0}
              total={total}
              barColor="bg-emerald-500"
            />
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-900">Task Status Overview</h3>
          <p className="mt-1 text-xs text-slate-500">Current workflow state of your tasks</p>
          <div className="mt-6 space-y-4">
            <DistributionBar
              label="Pending"
              count={stats.statusOverview?.Pending ?? 0}
              total={total}
              barColor="bg-slate-400"
            />
            <DistributionBar
              label="In Progress"
              count={stats.statusOverview?.['In Progress'] ?? 0}
              total={total}
              barColor="bg-indigo-600"
            />
            <DistributionBar
              label="Completed"
              count={stats.statusOverview?.Completed ?? 0}
              total={total}
              barColor="bg-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Recent Tasks</h3>
            <p className="text-xs text-slate-500">Your latest created tasks</p>
          </div>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {stats.recentTasks?.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks yet"
            description="Create your first task or use AI Breakdown to generate an action plan."
            action={
              <button
                type="button"
                onClick={() => setQuickAddOpen(true)}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" />
                Quick Add Task
              </button>
            }
          />
        ) : (
          <div className="space-y-3">
            {stats.recentTasks.map((task) => (
              <TaskRow
                key={task._id}
                task={task}
                compact
                onStatusChange={handleToggleStatus}
                onDeleteClick={() => {}}
              />
            ))}
          </div>
        )}
      </div>

      <QuickAddTaskModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onCreated={loadStats}
      />
    </div>
  );
}
