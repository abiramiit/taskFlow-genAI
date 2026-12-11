import { useCallback, useEffect, useState } from 'react';
import * as taskService from '../services/taskService';
import { extractErrorMessage } from '../utils/taskUtils';

export function useTasks(initialFilters = {}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(initialFilters);

  const loadTasks = useCallback(async (overrideFilters) => {
    setLoading(true);
    setError('');
    try {
      const activeFilters = overrideFilters ?? filters;
      const data = await taskService.fetchTasks(activeFilters);
      setTasks(data.tasks || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load tasks'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const changeStatus = async (taskId, newStatus) => {
    const data = await taskService.updateTaskStatus(taskId, newStatus);
    setTasks((prev) => prev.map((t) => (t._id === taskId ? data.task : t)));
    return data.task;
  };

  const removeTask = async (taskId) => {
    await taskService.deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
  };

  return {
    tasks,
    setTasks,
    loading,
    error,
    filters,
    setFilters,
    reloadTasks: loadTasks,
    changeStatus,
    removeTask,
  };
}
