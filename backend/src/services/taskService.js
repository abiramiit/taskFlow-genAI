import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import AppError from '../utils/AppError.js';
import { isValidObjectId, sanitizeTaskPayload } from '../utils/validators.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createTask(userId, body) {
  const { data, errors } = sanitizeTaskPayload(body, { isUpdate: false });
  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }

  return Task.create({
    ...data,
    user: userId,
  });
}

export async function createTasksBulk(userId, tasksInput) {
  if (!Array.isArray(tasksInput) || tasksInput.length === 0) {
    throw new AppError('Please provide at least one task to save', 400);
  }
  if (tasksInput.length > 25) {
    throw new AppError('Cannot create more than 25 tasks in a single batch', 400);
  }

  const docs = [];
  for (let i = 0; i < tasksInput.length; i += 1) {
    const { data, errors } = sanitizeTaskPayload(tasksInput[i], { isUpdate: false });
    if (errors.length > 0) {
      throw new AppError(`Task ${i + 1}: ${errors.join('. ')}`, 400);
    }
    docs.push({ ...data, user: userId });
  }

  return Task.insertMany(docs);
}

export async function getUserTasks(userId, query = {}) {
  const filter = { user: userId };

  if (query.status && TASK_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }

  if (query.priority && TASK_PRIORITIES.includes(query.priority)) {
    filter.priority = query.priority;
  }

  if (query.overdue === 'true') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    filter.status = { $ne: 'Completed' };
    filter.dueDate = { $ne: null, $lt: startOfToday };
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  let sort = { createdAt: -1 };
  if (query.sortBy === 'dueDate') {
    sort = { dueDate: 1, createdAt: -1 };
  } else if (query.sortBy === 'oldest') {
    sort = { createdAt: 1 };
  }

  const tasks = await Task.find(filter).sort(sort);

  if (query.sortBy === 'priority') {
    const rank = { High: 0, Medium: 1, Low: 2 };
    tasks.sort((a, b) => rank[a.priority] - rank[b.priority]);
  }

  return tasks;
}

export async function getUserTaskById(userId, taskId) {
  if (!isValidObjectId(taskId)) {
    throw new AppError('Invalid task ID', 400);
  }

  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (!task.user.equals(userId)) {
    throw new AppError('Not authorized to access this task', 403);
  }

  return task;
}

export async function updateUserTask(userId, taskId, body) {
  const task = await getUserTaskById(userId, taskId);
  const { data, errors } = sanitizeTaskPayload(body, { isUpdate: true });

  if (errors.length > 0) {
    throw new AppError(errors.join('. '), 400);
  }
  if (Object.keys(data).length === 0) {
    throw new AppError('No valid fields provided for update', 400);
  }

  Object.assign(task, data);
  await task.save();
  return task;
}

export async function updateUserTaskStatus(userId, taskId, status) {
  if (!TASK_STATUSES.includes(status)) {
    throw new AppError(`Status must be one of: ${TASK_STATUSES.join(', ')}`, 400);
  }

  const task = await getUserTaskById(userId, taskId);
  task.status = status;
  await task.save();
  return task;
}

export async function deleteUserTask(userId, taskId) {
  const task = await getUserTaskById(userId, taskId);
  await task.deleteOne();
  return task;
}
