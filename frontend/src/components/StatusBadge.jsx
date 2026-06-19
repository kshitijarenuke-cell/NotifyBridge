/**
 * components/StatusBadge.jsx
 * Renders a colour-coded pill badge for notification/delivery statuses.
 */

import { CheckCircle, Clock, XCircle, Loader2, Hourglass } from 'lucide-react';

const STATUS_CONFIG = {
  delivered: {
    className: 'badge-delivered',
    icon: <CheckCircle size={12} />,
    label: 'Delivered',
  },
  pending: {
    className: 'badge-pending',
    icon: <Clock size={12} />,
    label: 'Pending',
  },
  failed: {
    className: 'badge-failed',
    icon: <XCircle size={12} />,
    label: 'Failed',
  },
  processing: {
    className: 'badge-processing',
    icon: <Loader2 size={12} className="animate-spin" />,
    label: 'Processing',
  },
  waiting: {
    className: 'badge-waiting',
    icon: <Hourglass size={12} />,
    label: 'Waiting',
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status?.toLowerCase()] || STATUS_CONFIG.pending;
  return (
    <span className={cfg.className}>
      {cfg.icon}
      {cfg.label}
    </span>
  );
}
