import Task from '../models/Task.js';

/**
 * Calculate live productivity and task statistics for a user from MongoDB.
 */
export async function getUserDashboardStats(userId) {
  const tasks = await Task.find({ user: userId }).sort({ createdAt: -1 }).lean();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  let completedTasks = 0;
  let pendingTasks = 0;
  let inProgressTasks = 0;
  let overdueTasks = 0;

  const priorityDistribution = {
    High: 0,
    Medium: 0,
    Low: 0,
  };

  const statusOverview = {
    Pending: 0,
    'In Progress': 0,
    Completed: 0,
  };

  for (const task of tasks) {
    if (priorityDistribution[task.priority] !== undefined) {
      priorityDistribution[task.priority] += 1;
    }
    if (statusOverview[task.status] !== undefined) {
      statusOverview[task.status] += 1;
    }

    if (task.status === 'Completed') {
      completedTasks += 1;
    } else if (task.status === 'In Progress') {
      inProgressTasks += 1;
    } else {
      pendingTasks += 1;
    }

    if (
      task.status !== 'Completed' &&
      task.dueDate &&
      new Date(task.dueDate) < startOfToday
    ) {
      overdueTasks += 1;
    }
  }

  const totalTasks = tasks.length;
  const completionPercentage =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const recentTasks = tasks.slice(0, 5);
  const upcomingTasks = tasks
    .filter((t) => t.status !== 'Completed' && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    completionPercentage,
    priorityDistribution,
    statusOverview,
    recentTasks,
    upcomingTasks,
  };
}
