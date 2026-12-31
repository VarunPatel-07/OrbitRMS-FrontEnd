import { LuClipboardCheck, LuEye, LuPencil } from 'react-icons/lu';
import { Tooltip } from 'react-tooltip';

import {
  ManageAppliedSelfLeavesInterface,
  ManageAppliedTeamLeavesInterface,
} from '@/interface/LeavesModule.interface';
import EmployeeAvatar from '@/modules/leaves/components/EmployeeAvatar';
import LeaveStatusBadge from '@/modules/leaves/components/LeaveStatusBadge';
import {
  formatDays,
  formatLeaveDates,
  formatWeekdays,
  getHalfDayNote,
} from '@/modules/leaves/leaves.utils';

import Button from '@/components/common/Button';

type AnyLeave =
  ManageAppliedSelfLeavesInterface | ManageAppliedTeamLeavesInterface;

const TOOLTIP_ID = 'leave_action';
const ICON_BUTTON_CLASS =
  'inline-flex size-9 items-center justify-center rounded-md text-[#0b5cd6] hover:bg-[#e8f0fe]';
// Only requests that wait for a decision get the filled button
const REVIEW_CLASS =
  'inline-flex size-9 items-center justify-center rounded-md bg-[#0b5cd6] text-white hover:bg-[#0a4fb8]';
const NOTE_CLASS = 'block truncate text-[13px] text-[#51607a]';

function LeavesTable<T extends AnyLeave>({
  leaves,
  dateFormat,
  canReview = false,
  onView,
  onEdit,
}: {
  leaves: T[];
  dateFormat: string;
  /** Team and organization: shows who applied and asks for a decision */
  canReview?: boolean;
  onView: (leave: T) => void;
  onEdit?: (leave: T) => void;
}) {
  const columns = [
    { label: 'Dates', width: 'w-[22%]' },
    ...(canReview ? [{ label: 'Employee', width: 'w-[18%]' }] : []),
    { label: 'Duration', width: 'w-[14%]' },
    { label: 'Leave type', width: 'w-[13%]' },
    { label: 'Reason', width: canReview ? 'w-[13%]' : 'w-[18%]' },
    ...(canReview ? [] : [{ label: 'Approver', width: 'w-[11%]' }]),
    { label: 'Status', width: 'w-[11%]' },
  ];

  return (
    <>
      <div className='hide-scrollbar min-h-0 grow scroll-pt-10 overflow-auto'>
        <table
          className={`w-full table-fixed border-separate border-spacing-0 text-left text-sm text-[#15233b] ${canReview ? 'min-w-[1080px]' : 'min-w-[1060px]'}`}
        >
          <thead className='sticky top-0 z-10'>
            <tr className='h-10 text-[13px] text-[#51607a] [&>th]:border-y [&>th]:border-[#d9dfe9] [&>th]:bg-[#f7f9fc]'>
              {columns.map(({ label, width }) => (
                <th
                  key={label}
                  scope='col'
                  className={`${width} px-3 font-semibold first:pl-5`}
                >
                  {label}
                </th>
              ))}
              <th scope='col' className='pr-5 text-right font-semibold'>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((leave) => {
              const isPending = leave.status === 'pending';
              const needsReview = canReview && isPending;
              const viewLabel = needsReview ? 'Review request' : 'View details';
              const halfDayNote = getHalfDayNote(leave);

              return (
                <tr
                  key={leave.id}
                  className='h-[62px] transition-colors duration-100 hover:bg-[#f7f9fc] [&>td]:border-b [&>td]:border-[#e9edf4]'
                >
                  <td className='py-2 pl-5 pr-3'>
                    <span className='block whitespace-nowrap text-[15px] font-semibold tabular-nums'>
                      {formatLeaveDates(leave, dateFormat)}
                    </span>
                    <span className={NOTE_CLASS}>{formatWeekdays(leave)}</span>
                  </td>
                  {canReview && 'employee_info' in leave && (
                    <td className='px-3 py-2'>
                      <div className='flex items-center gap-2.5'>
                        <EmployeeAvatar
                          size={32}
                          name={leave.employee_info?.full_name}
                          profilePicture={leave.employee_info?.profile_picture}
                        />
                        <div className='min-w-0'>
                          <span
                            className='block truncate font-medium'
                            title={leave.employee_info?.full_name}
                          >
                            {leave.employee_info?.full_name}
                          </span>
                          <span className={NOTE_CLASS}>
                            {leave.employee_info?.employee_code}
                          </span>
                        </div>
                      </div>
                    </td>
                  )}
                  <td className='px-3 py-2'>
                    {formatDays(leave.total_days)}
                    {halfDayNote && (
                      <span className={NOTE_CLASS} title={halfDayNote}>
                        {halfDayNote}
                      </span>
                    )}
                  </td>
                  <td className='px-3 py-2'>
                    <span className='block truncate' title={leave.leave_name}>
                      {leave.leave_name}
                    </span>
                    {!leave.is_planned && (
                      <span className={NOTE_CLASS}>Unplanned</span>
                    )}
                  </td>
                  <td className='px-3 py-2 text-[#3c4a63]'>
                    <span className='line-clamp-2' title={leave.description}>
                      {leave.description || '–'}
                    </span>
                  </td>
                  {!canReview && (
                    <td className='px-3 py-2'>
                      <span className='block truncate'>
                        {leave.reporting_manager?.full_name || '–'}
                      </span>
                    </td>
                  )}
                  <td className='px-3 py-2'>
                    <LeaveStatusBadge status={leave.status} />
                  </td>
                  <td className='py-2 pr-5'>
                    <div className='flex justify-end gap-1'>
                      {onEdit && isPending && (
                        <Button
                          type='button'
                          className={ICON_BUTTON_CLASS}
                          aria-label='Edit request'
                          data-tooltip-id={TOOLTIP_ID}
                          data-tooltip-content='Edit request'
                          onClick={() => onEdit(leave)}
                        >
                          <LuPencil size={17} aria-hidden='true' />
                        </Button>
                      )}
                      <Button
                        type='button'
                        className={
                          needsReview ? REVIEW_CLASS : ICON_BUTTON_CLASS
                        }
                        aria-label={viewLabel}
                        data-tooltip-id={TOOLTIP_ID}
                        data-tooltip-content={viewLabel}
                        onClick={() => onView(leave)}
                      >
                        {needsReview ? (
                          <LuClipboardCheck size={18} aria-hidden='true' />
                        ) : (
                          <LuEye size={18} aria-hidden='true' />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Outside the scrolling area, so it is never cut off */}
      <Tooltip
        id={TOOLTIP_ID}
        place='left'
        positionStrategy='fixed'
        opacity={1}
        className='z-[15] !rounded-lg !bg-gray-900 !px-3 !py-1.5 text-xs !text-white'
      />
    </>
  );
}

export default LeavesTable;
