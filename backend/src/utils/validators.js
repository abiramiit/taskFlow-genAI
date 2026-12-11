import mongoose from 'mongoose';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email.trim());
}

export function sanitizeTaskPayload(body, { isUpdate = false } = {}) {
  const errors = [];
  const data = {};

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 2) {
      errors.push('Task title must be at least 2 characters');
    } else if (body.title.trim().length > 160) {
      errors.push('Task title cannot exceed 160 characters');
    } else {
      data.title = body.title.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push('Description must be a string');
    } else if (body.description.trim().length > 2000) {
      errors.push('Description cannot exceed 2000 characters');
    } else {
      data.description = body.description.trim();
    }
  }

  if (body.priority !== undefined) {
    if (!TASK_PRIORITIES.includes(body.priority)) {
      errors.push(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`);
    } else {
      data.priority = body.priority;
    }
  }

  if (body.status !== undefined) {
    if (!TASK_STATUSES.includes(body.status)) {
      errors.push(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
    } else {
      data.status = body.status;
    }
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') {
      data.dueDate = null;
    } else {
      const parsed = new Date(body.dueDate);
      if (Number.isNaN(parsed.getTime())) {
        errors.push('Invalid dueDate format');
      } else {
        data.dueDate = parsed;
      }
    }
  }

  if (body.estimatedTime !== undefined) {
    if (typeof body.estimatedTime !== 'string') {
      errors.push('Estimated time must be a string');
    } else {
      data.estimatedTime = body.estimatedTime.trim().slice(0, 60);
    }
  }

  return { data, errors };
}
