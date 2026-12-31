import { LEAVE_STATUS_CONFIG } from '@/utils/constants/global.constants';

function LeaveStatusBadge({ status }: { status: string }) {
  const { label, className } =
    LEAVE_STATUS_CONFIG[status as keyof typeof LEAVE_STATUS_CONFIG] ||
    LEAVE_STATUS_CONFIG.pending;

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-[5px] px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}

export default LeaveStatusBadge;
