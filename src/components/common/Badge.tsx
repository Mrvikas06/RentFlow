import React from 'react';

interface BadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ status, size = 'sm' }) => {
  const s = status.toLowerCase();

  let styles = 'bg-[#221f24] text-neutral-300 border-[#2e2a32]';
  let label = status;

  if (s === 'paid' || s === 'completed' || s === 'active' || s === 'occupied') {
    styles = 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60';
    label = s === 'paid' ? 'Paid' : s === 'active' ? 'Active' : s === 'occupied' ? 'Occupied' : 'Completed';
  } else if (s === 'partial' || s === 'moderate') {
    styles = 'bg-amber-950/60 text-amber-300 border-amber-800/60';
    label = s === 'partial' ? 'Partial' : 'Moderate';
  } else if (s === 'pending' || s === 'critical' || s === 'danger' || s === 'vacated' || s === 'reverted') {
    styles = 'bg-rose-950/60 text-rose-300 border-rose-800/60';
    label = s === 'pending' ? 'Pending' : s === 'critical' ? 'Overdue (30d+)' : s === 'vacated' ? 'Vacated' : status;
  } else if (s === 'vacant') {
    styles = 'bg-sky-950/60 text-sky-300 border-sky-800/60';
    label = 'Vacant';
  } else if (s === 'upi') {
    styles = 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60';
    label = 'UPI';
  } else if (s === 'cash') {
    styles = 'bg-[#242126] text-neutral-200 border-[#38343c]';
    label = 'Cash';
  } else if (s === 'bank transfer') {
    styles = 'bg-purple-950/60 text-purple-300 border-purple-800/60';
    label = 'Bank Transfer';
  }

  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border shadow-xs transition-colors ${padding} ${styles}`}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-80" />
      {label}
    </span>
  );
};

