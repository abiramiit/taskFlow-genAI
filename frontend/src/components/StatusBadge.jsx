import { STATUS_STYLES } from '../utils/taskUtils';

export default function StatusBadge({ status }) {
  const badgeClass = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
    >
      {status}
    </span>
  );
}
