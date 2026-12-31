import { LeaveBalanceInterface } from '@/interface/OrganizationSettings.interface';
import { getLeaveTypeIcon } from '@/modules/leaves/leaves.utils';

/** Side panel of the apply forms: days left for every leave type */
function LeaveBalancePanel({
  leaveTypes,
  selected,
  isLoading = false,
  emptyMessage,
}: {
  leaveTypes: LeaveBalanceInterface[];
  /** The type chosen in the form is highlighted */
  selected: LeaveBalanceInterface | null;
  isLoading?: boolean;
  emptyMessage: string;
}) {
  const renderBalances = () => {
    if (isLoading)
      return (
        <div role='status' className='space-y-2.5'>
          <span className='sr-only'>Loading leave balance</span>
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className='h-[82px] animate-pulse rounded-lg bg-[#e5e9f1]'
            />
          ))}
        </div>
      );

    if (leaveTypes.length === 0)
      return <p className='text-sm text-[#51607a]'>{emptyMessage}</p>;

    return (
      <ul className='space-y-2.5'>
        {leaveTypes.map((leaveType) => {
          const { leave_type_id, leave_name, available_leaves } = leaveType;
          const total = leaveType.max_number_of_leave;
          const isSelected = selected?.leave_type_id === leave_type_id;
          const isUsedUp = available_leaves <= 0;
          const percentLeft = total
            ? Math.min(Math.max((available_leaves / total) * 100, 0), 100)
            : 0;
          const Icon = getLeaveTypeIcon(leave_name);

          return (
            <li
              key={leave_type_id}
              className={`rounded-lg border bg-white p-3 ${
                isSelected
                  ? 'border-[var(--them-green-color)] ring-1 ring-[var(--them-green-color)]'
                  : 'border-[#d9dfe9]'
              }`}
            >
              <div className='flex items-center gap-2.5'>
                <span
                  aria-hidden='true'
                  className={`flex size-8 shrink-0 items-center justify-center rounded-md ${
                    isUsedUp
                      ? 'bg-[#e9ecf1] text-[#51607a]'
                      : 'bg-[#e8f0fe] text-[#0b5cd6]'
                  }`}
                >
                  <Icon size={17} />
                </span>
                <div className='min-w-0'>
                  <p
                    className='line-clamp-2 break-words text-[13px] font-medium leading-tight text-[#15233b]'
                    title={leave_name}
                  >
                    {leave_name}
                  </p>
                  <p className='mt-0.5 text-[13px] tabular-nums text-[#51607a]'>
                    {isUsedUp ? (
                      'None left'
                    ) : (
                      <>
                        <span className='text-base font-bold text-[#15233b]'>
                          {available_leaves}
                        </span>{' '}
                        of {total} left
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div
                aria-hidden='true'
                className='mt-2.5 h-1 overflow-hidden rounded-full bg-[#e5e9f1]'
              >
                <div
                  className='h-full rounded-full bg-[#0b5cd6]'
                  style={{ width: `${percentLeft}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <aside
      aria-label='Leave balance'
      className='hide-scrollbar w-[260px] shrink-0 overflow-y-auto border-l border-[#d9dfe9] bg-[#f7f9fc] px-4 py-6'
    >
      <h3 className='mb-3 text-sm font-semibold text-[#15233b]'>
        Leave Balance
      </h3>
      {renderBalances()}
    </aside>
  );
}

export default LeaveBalancePanel;
