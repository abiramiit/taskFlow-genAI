import * as taskService from '../services/taskService.js';

/**
 * POST /api/tasks
 */
export async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.user._id, req.body);
    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/tasks/bulk
 */
export async function createTasksBulk(req, res, next) {
  try {
    const tasks = await taskService.createTasksBulk(req.user._id, req.body.tasks);
    return res.status(201).json({
      success: true,
      message: `${tasks.length} task(s) saved successfully`,
      tasks,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks
 */
export async function getTasks(req, res, next) {
  try {
    const tasks = await taskService.getUserTasks(req.user._id, req.query);
    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/tasks/:id
 */
export async function getTaskById(req, res, next) {
  try {
    const task = await taskService.getUserTaskById(req.user._id, req.params.id);
    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /api/tasks/:id
 */
export async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateUserTask(req.user._id, req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/tasks/:id/status
 */
export async function updateTaskStatus(req, res, next) {
  try {
    const task = await taskService.updateUserTaskStatus(
      req.user._id,
      req.params.id,
      req.body.status
    );
    return res.status(200).json({
      success: true,
      message: 'Task status updated',
      task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/tasks/:id
 */
export async function deleteTask(req, res, next) {
  try {
    await taskService.deleteUserTask(req.user._id, req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}
