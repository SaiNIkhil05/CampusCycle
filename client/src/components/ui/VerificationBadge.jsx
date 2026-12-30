import { BadgeCheck, Clock, ShieldAlert, ShieldOff } from 'lucide-react';

export default function VerificationBadge({ status, showLabel = false, size = 'sm' }) {
  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  if (status === 'verified') {
    return (
      <span
        title="Verified Student"
        className={`inline-flex items-center gap-1 rounded-full ${
          showLabel
            ? 'bg-[#20A477]/12 text-[#145C45] px-2.5 py-0.5 text-xs font-semibold border border-[#20A477]/20'
            : 'text-[#20A477]'
        }`}
      >
        <BadgeCheck className={iconSize} />
        {showLabel && 'Verified Student'}
      </span>
    );
  }

  if (!showLabel) return null;

  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 px-2.5 py-0.5 text-xs font-semibold border border-amber-200/70">
        <Clock className={iconSize} />
        Verification Pending
      </span>
    );
  }

  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 text-red-700 px-2.5 py-0.5 text-xs font-semibold border border-red-200/70">
        <ShieldAlert className={iconSize} />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-600 px-2.5 py-0.5 text-xs font-semibold border border-slate-200">
      <ShieldOff className={iconSize} />
      Unverified
    </span>
  );
}
