import { IoEye } from 'react-icons/io5';

import { AttendanceSessionInterface } from '@/interface/Attendance.inteeface';
import {
  getDaysCrossed,
  getSegmentPosition,
  getSessionSegments,
  getTimelineTicks,
  TIMELINE_GRID_CLASS,
  TimelineWindow,
} from '@/modules/Attendance/attendanceTimeline.utils';

import Button from '@/components/common/Button';
import {
  calculateEffectiveBreakHours,
  calculateEffectiveGrossHors,
  formatDurationString,
  formateDate,
  formatHoursToHM,
  ParseIsoDateToLocalDate,
  renderFormateTime,
} from '@/utils/helpers/commonHelpers';

function AttendanceSessionRow({
  session,
  defaultDateFormate,
  timelineWindow,
  ticks,
  tooltipId,
  onViewDetails,
}: {
  session: AttendanceSessionInterface;
  defaultDateFormate: string;
  timelineWindow: TimelineWindow;
  ticks: ReturnType<typeof getTimelineTicks>;
  tooltipId: string;
  onViewDetails: (session: AttendanceSessionInterface) => void;
}) {
  const isOngoing = !session.punch_out_time;
  const isCompleted = session?.status === 'completed';

  const dateLabel = ParseIsoDateToLocalDate(
    session.punch_in_time
  )?.toLocaleDateString(undefined, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
  const punchInLabel = renderFormateTime(session.punch_in_time);
  const punchOutLabel = session.punch_out_time
    ? renderFormateTime(session.punch_out_time)
    : 'Now';
  const daysCrossed = getDaysCrossed(session);
  const segments = getSessionSegments(session);

  const grossHours = isCompleted
    ? formatDurationString(session.total_gross_minutes)
    : calculateEffectiveGrossHors({ punchInTime: session?.punch_in_time });
  const breakHours = isCompleted
    ? formatDurationString(session.total_break_minutes)
    : formatHoursToHM(calculateEffectiveBreakHours(session.breaks));
  const effectiveHours = isCompleted
    ? formatDurationString(session.total_effective_minutes)
    : calculateEffectiveGrossHors({
        punchInTime: session?.punch_in_time,
        breakHours: calculateEffectiveBreakHours(session.breaks),
      });

  return (
    <li
      className={`${TIMELINE_GRID_CLASS} transition-colors duration-150 last:rounded-b-xl hover:bg-gray-50`}
    >
      {/* Day and punch times */}
      <div className='min-w-0 py-3'>
        <p className='flex items-center gap-2 text-sm font-semibold text-gray-900'>
          <span
            data-tooltip-id={tooltipId}
            data-tooltip-content={formateDate(
              session.punch_in_time,
              defaultDateFormate,
              false
            )}
          >
            {dateLabel}
          </span>
          {isOngoing && (
            <span className='h-2 w-2 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none' />
          )}
        </p>
        <p className='mt-0.5 whitespace-nowrap text-xs tabular-nums text-gray-500'>
          {punchInLabel} –{' '}
          <span className={isOngoing ? 'font-medium text-emerald-700' : ''}>
            {punchOutLabel}
          </span>
          {daysCrossed > 0 && (
            <sup className='ml-0.5 text-[10px]'>+{daysCrossed}d</sup>
          )}
        </p>
      </div>

      {/* Timeline, on the same hour scale as every other row */}
      <div
        className='relative order-last col-span-3 mb-3 h-8 md:order-none md:col-span-1 md:mb-0 md:h-full'
        role='img'
        aria-label={segments.map(({ label }) => label).join(', ')}
      >
        {ticks.map(({ hour, left }) => (
          <span
            key={hour}
            className='absolute inset-y-0 w-px bg-gray-100'
            style={{ left: `${left}%` }}
          />
        ))}
        {segments.map((segment) => {
          const position = getSegmentPosition(segment, timelineWindow);
          if (!position) return null;
          return (
            // Taller than the bar it draws, so short stretches are easy to hover
            <span
              key={segment.key}
              className='absolute top-1/2 flex h-8 min-w-1.5 -translate-y-1/2 items-center px-px'
              style={{ left: `${position.left}%`, width: `${position.width}%` }}
              data-tooltip-id={tooltipId}
              data-tooltip-content={segment.label}
            >
              <span
                className={
                  segment.type === 'work'
                    ? 'h-3.5 w-full rounded bg-emerald-500'
                    : 'h-1 w-full rounded-full bg-amber-400'
                }
              />
            </span>
          );
        })}
      </div>

      {/* Hours */}
      <div
        className='text-right tabular-nums'
        data-tooltip-id={tooltipId}
        data-tooltip-content={`Gross ${grossHours} · Break ${breakHours}`}
      >
        <p className='text-sm font-semibold text-gray-900'>{effectiveHours}</p>
        <p className='mt-0.5 whitespace-nowrap text-xs text-gray-500'>
          {breakHours} break
        </p>
      </div>

      <Button
        type='button'
        className='flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-[transform,color,background-color] duration-150 ease-out hover:bg-gray-200/60 hover:text-gray-700 active:scale-[0.97]'
        aria-label={`View details for ${dateLabel}`}
        data-tooltip-id={tooltipId}
        data-tooltip-content='View details'
        onClick={() => onViewDetails(session)}
      >
        <IoEye className='text-[18px]' />
      </Button>
    </li>
  );
}

export default AttendanceSessionRow;
