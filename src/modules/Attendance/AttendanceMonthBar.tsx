import { RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri';

import { AttendanceMonthInterface } from '@/interface/Attendance.inteeface';
import {
  AttendanceMonth,
  formatMonth,
  getWorkedMinutes,
  isSameMonth,
  shiftMonth,
} from '@/modules/Attendance/attendance.utils';

import Button from '@/components/common/Button';
import { formatDurationString } from '@/utils/helpers/commonHelpers';

const NAV_BUTTON_CLASS =
  'flex h-8 w-8 items-center justify-center rounded-md text-2xl text-gray-900 transition-[transform,background-color] duration-150 ease-out hover:bg-gray-100 active:scale-[0.97] disabled:opacity-30 disabled:active:scale-100';

function AttendanceMonthBar({
  shownMonth,
  currentMonth,
  data,
  onMonthChange,
}: {
  shownMonth: AttendanceMonth;
  currentMonth: AttendanceMonth;
  /** null while the shown month is loading */
  data: AttendanceMonthInterface | null;
  onMonthChange: (month: AttendanceMonth) => void;
}) {
  const isCurrentMonth = isSameMonth(shownMonth, currentMonth);
  const summary = data?.summary;

  const stats = [
    { label: 'Present', value: summary?.present, dot: 'bg-emerald-600' },
    { label: 'Half day', value: summary?.half_day, dot: 'bg-amber-500' },
    { label: 'Absent', value: summary?.absent, dot: 'bg-rose-600' },
    { label: 'On leave', value: summary?.on_leave, dot: 'bg-blue-600' },
  ];

  return (
    <div className='flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3'>
      <div className='flex items-center gap-1'>
        {/* Fixed width, so the arrows stay put when the month name changes */}
        <h2 className='w-44 text-lg font-bold text-gray-900' aria-live='polite'>
          {formatMonth(shownMonth)}
        </h2>
        <Button
          type='button'
          className={NAV_BUTTON_CLASS}
          aria-label='Previous month'
          onClick={() => onMonthChange(shiftMonth(shownMonth, -1))}
        >
          <RiArrowLeftSLine />
        </Button>
        <Button
          type='button'
          className={NAV_BUTTON_CLASS}
          aria-label='Next month'
          disabled={isCurrentMonth}
          onClick={() => onMonthChange(shiftMonth(shownMonth, 1))}
        >
          <RiArrowRightSLine />
        </Button>
        {!isCurrentMonth && (
          <Button
            type='button'
            className='ml-1 h-8 rounded-md border border-gray-400 px-3 text-sm font-medium text-gray-900 transition-[transform,background-color] duration-150 ease-out hover:bg-gray-100 active:scale-[0.97]'
            onClick={() => onMonthChange(currentMonth)}
          >
            This month
          </Button>
        )}
      </div>

      <dl className='flex flex-wrap items-center gap-x-5 gap-y-1 text-sm'>
        {stats.map(({ label, value, dot }) => (
          <div key={label} className='flex items-center gap-1.5'>
            <span className={`h-2 w-2 rounded-full ${dot}`} />
            <dt className='text-gray-700'>{label}</dt>
            <dd className='min-w-[2ch] font-semibold tabular-nums text-gray-900'>
              {value ?? '–'}
            </dd>
          </div>
        ))}
        <div className='flex items-center gap-1.5 border-l border-gray-300 pl-5'>
          <dt className='text-gray-700'>Month total</dt>
          <dd className='min-w-[8ch] text-right font-semibold tabular-nums text-gray-900'>
            {data ? formatDurationString(getWorkedMinutes(data.weeks)) : '–'}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default AttendanceMonthBar;
