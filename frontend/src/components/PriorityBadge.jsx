import { PRIORITY_STYLES } from '../utils/taskUtils';

export default function PriorityBadge({ priority }) {
  const badgeClass = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
    >
      {priority}
    </span>
  );
}
