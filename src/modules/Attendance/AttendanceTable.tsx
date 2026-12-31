import { useState } from 'react';

import { RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri';

import {
  AttendanceDayInterface,
  AttendanceDayStatus,
  AttendanceWeekInterface,
} from '@/interface/Attendance.inteeface';
import {
  AttendanceWeekSlot,
  getDayTotals,
  getWeekName,
  getWeekSlots,
  getWorkedMinutes,
  isSessionOngoing,
  parseDayDate,
} from '@/modules/Attendance/attendance.utils';

import Button from '@/components/common/Button';
import ShowAttendanceSessionModal from '@/components/modals/ShowAttendanceSessionModal';
import {
  formatDurationString,
  renderFormateTime,
} from '@/utils/helpers/commonHelpers';

const PILL_CLASS = 'rounded-full px-2.5 py-1';

const STATUS: Record<
  AttendanceDayStatus,
  { label: string; className: string }
> = {
  present: {
    label: 'Present',
    className: `${PILL_CLASS} bg-emerald-100 text-emerald-800`,
  },
  half_day: {
    label: 'Half day',
    className: `${PILL_CLASS} bg-amber-100 text-amber-900`,
  },
  absent: {
    label: 'Absent',
    className: `${PILL_CLASS} bg-rose-100 text-rose-800`,
  },
  on_leave: {
    label: 'On leave',
    className: `${PILL_CLASS} bg-blue-100 text-blue-800`,
  },
  holiday: {
    label: 'Holiday',
    className: `${PILL_CLASS} bg-violet-100 text-violet-800`,
  },
  not_punched_in: {
    label: 'Not punched in',
    className: `${PILL_CLASS} bg-gray-200 text-gray-800`,
  },
  // Nothing happened on these days, so they stay plain text
  weekly_off: { label: 'Weekly off', className: 'text-gray-700' },
  upcoming: { label: 'Upcoming', className: 'text-gray-700' },
  not_joined: { label: 'Not joined yet', className: 'text-gray-700' },
};

const WORKING_NOW = {
  label: 'Working now',
  className: `${PILL_CLASS} bg-emerald-700 text-white`,
};

const ON_BREAK = {
  label: 'On a break',
  className: `${PILL_CLASS} bg-amber-100 text-amber-900`,
};

const COLUMNS = [
  { label: 'Date', width: 'w-[20%]' },
  { label: 'Status', width: 'w-[26%]' },
  { label: 'Punch in', width: 'w-[12%]' },
  { label: 'Punch out', width: 'w-[12%]' },
  { label: 'Break', width: 'w-[10%]' },
  { label: 'Worked', width: 'w-[10%]' },
  { label: 'Details', width: 'w-[10%]', isHidden: true },
];

const PAGER_BUTTON_CLASS =
  'flex h-8 min-w-8 items-center justify-center rounded-md text-sm font-medium transition-[transform,background-color] duration-150 ease-out active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100';
const PAGER_IDLE_CLASS = 'text-gray-900 hover:bg-gray-100';

const formatShortDate = (value: string) =>
  parseDayDate(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  });

/** Short explanation next to the status, only when the status is not enough */
const getNote = (day: AttendanceDayInterface) =>
  [
    day.holiday_name,
    day.leave_halves.length === 1 &&
      (day.leave_halves[0] === 'first_half'
        ? 'First half on leave'
        : 'Second half on leave'),
    day.sessions.length > 1 && `${day.sessions.length} punch-ins`,
    day.sessions.some((session) => session.is_regularize_required) &&
      'Needs correction',
  ]
    .filter(Boolean)
    .join(', ');

function DayRow({
  slot: { date, day },
  isToday,
  onViewDetails,
}: {
  slot: AttendanceWeekSlot;
  isToday: boolean;
  onViewDetails: (day: AttendanceDayInterface) => void;
}) {
  const sessions = day?.sessions ?? [];
  const hasSessions = sessions.length > 0;
  const isOngoing = sessions.some(isSessionOngoing);
  const lastPunchOut = sessions[sessions.length - 1]?.punch_out_time;
  const totals = day ? getDayTotals(day) : null;
  const localDate = parseDayDate(date);
  const emptyCell = <span className='text-gray-500'>–</span>;

  const renderStatus = () => {
    if (!day)
      return (
        <span className='text-xs text-gray-600'>
          In {localDate.toLocaleDateString(undefined, { month: 'long' })}
        </span>
      );

    const isOnBreak = sessions.some(
      (session) =>
        isSessionOngoing(session) &&
        session.breaks.some((item) => !item.break_end_time)
    );
    const ongoingStatus = isOnBreak ? ON_BREAK : WORKING_NOW;
    const status = isOngoing ? ongoingStatus : STATUS[day.status];
    const note = getNote(day);
    return (
      <div className='flex items-center gap-2'>
        <span
          className={`shrink-0 whitespace-nowrap text-xs font-semibold ${status.className}`}
        >
          {status.label}
        </span>
        {note && (
          <span className='truncate text-xs text-gray-700' title={note}>
            {note}
          </span>
        )}
      </div>
    );
  };

  const renderPunchOut = () => {
    if (isOngoing) return emptyCell;
    if (!lastPunchOut)
      return <span className='font-semibold text-rose-700'>Missing</span>;
    return renderFormateTime(lastPunchOut);
  };

  return (
    <tr
      className={`h-12 [&:not(:last-child)>*]:border-b [&>*]:border-gray-200 ${
        isToday ? 'bg-blue-50' : ''
      }`}
    >
      <th scope='row' className='whitespace-nowrap px-5 text-left font-normal'>
        <span
          className={
            hasSessions || isToday
              ? 'font-semibold text-gray-900'
              : 'text-gray-700'
          }
        >
          {localDate.toLocaleDateString(undefined, { weekday: 'short' })},{' '}
          {formatShortDate(date)}
        </span>
        {isToday && (
          <span className='ml-2 text-xs font-semibold text-blue-700'>
            Today
          </span>
        )}
      </th>
      <td className='px-5'>{renderStatus()}</td>
      {/* No punches: empty cells say it with less noise than dashes */}
      {day && totals && hasSessions ? (
        <>
          <td className='whitespace-nowrap px-5 text-gray-900'>
            {renderFormateTime(sessions[0].punch_in_time)}
          </td>
          <td className='whitespace-nowrap px-5 text-gray-900'>
            {renderPunchOut()}
          </td>
          <td className='whitespace-nowrap px-5 text-gray-900'>
            {totals.breaks > 0
              ? formatDurationString(totals.breaks)
              : emptyCell}
          </td>
          <td className='whitespace-nowrap px-5 font-bold text-gray-900'>
            {formatDurationString(totals.effective)}
          </td>
          <td className='px-5 text-right'>
            <Button
              type='button'
              className='-mr-2 rounded-md px-2 py-1.5 text-sm font-medium text-blue-700 transition-[transform,background-color] duration-150 ease-out hover:bg-blue-100 active:scale-[0.97]'
              aria-label={`View details for ${formatShortDate(date)}`}
              onClick={() => onViewDetails(day)}
            >
              View
            </Button>
          </td>
        </>
      ) : (
        <td colSpan={5} />
      )}
    </tr>
  );
}

function AttendanceTable({
  weeks,
  weekIndex,
  today,
  onWeekChange,
  onPrevious,
  onNext,
}: {
  weeks: AttendanceWeekInterface[];
  weekIndex: number;
  today: string;
  onWeekChange: (index: number) => void;
  onPrevious: () => void;
  /** undefined when there is no later week to show */
  onNext?: () => void;
}) {
  const [selectedDay, setSelectedDay] = useState<AttendanceDayInterface | null>(
    null
  );

  const week = weeks[weekIndex];
  const slots = getWeekSlots(week);
  const weekName = getWeekName(week, today);
  // Only this month's days, as the week total counts nothing else
  const firstDate = formatShortDate(week.days[0].date);
  const lastDate = formatShortDate(week.days[week.days.length - 1].date);
  const weekRange =
    firstDate === lastDate ? firstDate : `${firstDate} – ${lastDate}`;

  return (
    <>
      <div className='w-full overflow-hidden rounded-xl border border-gray-300 bg-white'>
        <div className='flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2 border-b border-gray-200 px-5'>
          <div className='flex items-baseline gap-3' aria-live='polite'>
            <h3 className='text-base font-semibold text-gray-900'>
              {weekName || weekRange}
            </h3>
            {weekName && (
              <span className='text-sm text-gray-700'>{weekRange}</span>
            )}
          </div>

          <div className='flex flex-wrap items-center gap-x-8 gap-y-2'>
            <p className='text-sm text-gray-700'>
              Week total
              <span className='ml-2 text-base font-bold tabular-nums text-gray-900'>
                {formatDurationString(getWorkedMinutes([week]))}
              </span>
            </p>

            <nav
              className='flex items-center gap-0.5'
              aria-label='Weeks of the month'
            >
              <span className='mr-1 text-sm text-gray-700'>Week</span>
              <Button
                type='button'
                className={`${PAGER_BUTTON_CLASS} ${PAGER_IDLE_CLASS} text-xl`}
                aria-label='Previous week'
                onClick={onPrevious}
              >
                <RiArrowLeftSLine />
              </Button>
              {weeks.map(({ week_number }, index) => (
                <Button
                  key={week_number}
                  type='button'
                  className={`${PAGER_BUTTON_CLASS} ${
                    index === weekIndex
                      ? 'bg-gray-900 text-white'
                      : PAGER_IDLE_CLASS
                  }`}
                  aria-label={`Week ${week_number}`}
                  aria-current={index === weekIndex ? 'page' : undefined}
                  onClick={() => onWeekChange(index)}
                >
                  {`${week_number}`}
                </Button>
              ))}
              <Button
                type='button'
                className={`${PAGER_BUTTON_CLASS} ${PAGER_IDLE_CLASS} text-xl`}
                aria-label='Next week'
                disabled={!onNext}
                onClick={onNext}
              >
                <RiArrowRightSLine />
              </Button>
            </nav>
          </div>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full min-w-[960px] table-fixed border-separate border-spacing-0 text-sm tabular-nums'>
            <thead>
              <tr className='h-10 bg-gray-50 text-left text-gray-700'>
                {COLUMNS.map(({ label, width, isHidden }) => (
                  <th
                    key={label}
                    scope='col'
                    className={`${width} whitespace-nowrap border-b border-gray-200 px-5 text-xs font-semibold`}
                  >
                    <span className={isHidden ? 'sr-only' : ''}>{label}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => (
                <DayRow
                  key={slot.date}
                  slot={slot}
                  isToday={slot.date === today}
                  onViewDetails={setSelectedDay}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ShowAttendanceSessionModal
        day={selectedDay}
        handleCancel={() => setSelectedDay(null)}
      />
    </>
  );
}

export default AttendanceTable;
