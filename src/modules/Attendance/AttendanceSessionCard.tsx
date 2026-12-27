import { useState } from 'react';

import { IoEye } from 'react-icons/io5';
import { Tooltip } from 'react-tooltip';

import { AttendanceSessionInterface } from '@/interface/Attendance.inteeface';

import Button from '@/components/common/Button';
import ShowAttendanceSessionModal from '@/components/modals/ShowAttendanceSessionModal';
import {
  calculateEffectiveBreakHours,
  calculateEffectiveGrossHors,
  formatDurationString,
  formateDate,
  formatHoursToHM,
  ParseIsoDateToLocalDate,
  renderFormateTime,
} from '@/utils/helpers/commonHelpers';

const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

// Position each break on the session timeline as a % offset/width
const getBreakSegments = (session: AttendanceSessionInterface) => {
  const start = ParseIsoDateToLocalDate(session.punch_in_time)?.getTime();
  const end = session.punch_out_time
    ? ParseIsoDateToLocalDate(session.punch_out_time)?.getTime()
    : Date.now();

  if (!start || !end || end <= start) return [];
  const total = end - start;

  return (session.breaks ?? []).flatMap((b) => {
    const breakStart = ParseIsoDateToLocalDate(b.break_start_time)?.getTime();
    if (!breakStart) return [];
    const breakEnd = b.break_end_time
      ? ParseIsoDateToLocalDate(b.break_end_time)?.getTime() ?? Date.now()
      : Date.now();

    const left = clampPercent(((breakStart - start) / total) * 100);
    const width = clampPercent(((breakEnd - breakStart) / total) * 100);

    return [
      {
        id: b.id,
        left,
        width: Math.max(width, 1),
        label: `Break ${renderFormateTime(b.break_start_time)} – ${
          b.break_end_time ? renderFormateTime(b.break_end_time) : 'now'
        }`,
      },
    ];
  });
};

function AttendanceSessionRow({
  session,
  defaultDateFormate,
}: {
  session: AttendanceSessionInterface;
  defaultDateFormate: string;
}) {
  const [selectedSession, setSelectedSession] =
    useState<AttendanceSessionInterface | null>(null);

  const handelOnClose = () => {
    setSelectedSession(null);
  };

  const isOngoing = !session.punch_out_time;
  const isCompleted = session?.status === 'completed';
  const tooltipId = `attendance_row_${session.id}`;

  const sessionDate = ParseIsoDateToLocalDate(session.punch_in_time);
  const breakSegments = getBreakSegments(session);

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
    <>
      <div className='w-full flex items-center gap-6 rounded-xl border border-gray-200 bg-white px-5 py-3.5 hover:border-gray-300 transition-colors'>
        {/* Date */}
        <div
          className='flex items-center gap-2 min-w-[120px]'
          data-tooltip-id={tooltipId}
          data-tooltip-content={formateDate(
            session?.created_at,
            defaultDateFormate,
            false
          )}
        >
          {isOngoing && (
            <span className='h-2 w-2 rounded-full bg-emerald-500 animate-pulse' />
          )}
          <span className='text-sm font-semibold text-gray-800'>
            {sessionDate?.toLocaleDateString(undefined, {
              weekday: 'short',
              day: '2-digit',
              month: 'short',
            })}
          </span>
        </div>

        {/* Timeline */}
        <div className='flex-1 flex items-center gap-3 min-w-0'>
          <span className='text-sm tabular-nums text-gray-600 whitespace-nowrap'>
            {renderFormateTime(session.punch_in_time)}
          </span>
          <div className='relative flex-1 h-1 rounded-full bg-gray-200'>
            {breakSegments.map((segment) => (
              <div
                key={segment.id}
                className='absolute top-0 h-full rounded-full bg-amber-400'
                style={{ left: `${segment.left}%`, width: `${segment.width}%` }}
                data-tooltip-id={tooltipId}
                data-tooltip-content={segment.label}
              />
            ))}
          </div>
          <span
            className={`text-sm tabular-nums whitespace-nowrap ${
              isOngoing ? 'text-emerald-600 font-medium' : 'text-gray-600'
            }`}
          >
            {isOngoing ? 'Now' : renderFormateTime(session.punch_out_time!)}
          </span>
        </div>

        {/* Hours */}
        <div
          className='flex items-baseline gap-2 min-w-[150px] justify-end'
          data-tooltip-id={tooltipId}
          data-tooltip-content={`Gross ${grossHours} · Break ${breakHours}`}
        >
          <span className='text-sm font-semibold tabular-nums text-gray-900'>
            {effectiveHours}
          </span>
          <span className='text-xs text-gray-400'>{breakHours} break</span>
        </div>

        <Button
          type='button'
          className='text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-1.5 rounded-lg transition-colors'
          data-tooltip-id={tooltipId}
          data-tooltip-content='View details'
          onClick={() => setSelectedSession(session)}
        >
          <IoEye className='text-[18px]' />
        </Button>

        <Tooltip
          id={tooltipId}
          opacity={'100'}
          className='z-[15] !bg-gray-900 !text-white text-xs !px-3 !py-1.5 !rounded-lg'
        />
      </div>

      <ShowAttendanceSessionModal
        session={selectedSession}
        handleCancel={handelOnClose}
      />
    </>
  );
}

export default AttendanceSessionRow;
