export const PRIORITIES = ['High', 'Medium', 'Low'];
export const STATUSES = ['Pending', 'In Progress', 'Completed'];

export const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  Medium: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  Low: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
};

export const STATUS_STYLES = {
  Pending: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/15',
  'In Progress': 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
  Completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
};

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}
