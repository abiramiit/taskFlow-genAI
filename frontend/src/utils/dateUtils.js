export function formatDate(dateValue) {
  if (!dateValue) return 'No deadline';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function toDateInputValue(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function isTaskOverdue(task) {
  if (!task || task.status === 'Completed' || !task.dueDate) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return new Date(task.dueDate) < startOfToday;
}

export function getRelativeDueLabel(task) {
  if (!task?.dueDate) return 'No due date';
  if (task.status === 'Completed') return `Due ${formatDate(task.dueDate)}`;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const due = new Date(task.dueDate);
  const dueMidnight = new Date(due);
  dueMidnight.setHours(0, 0, 0, 0);

  const diffDays = Math.round((dueMidnight - startOfToday) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return `${Math.abs(diffDays)}d overdue`;
  }
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `Due ${formatDate(task.dueDate)}`;
}
