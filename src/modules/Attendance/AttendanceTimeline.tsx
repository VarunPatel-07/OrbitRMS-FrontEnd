import { useState } from 'react';

import { Tooltip } from 'react-tooltip';

import { AttendanceSessionInterface } from '@/interface/Attendance.inteeface';
import AttendanceSessionRow from '@/modules/Attendance/AttendanceSessionCard';
import {
  getTimelineTicks,
  getTimelineWindow,
  TIMELINE_GRID_CLASS,
} from '@/modules/Attendance/attendanceTimeline.utils';

import ShowAttendanceSessionModal from '@/components/modals/ShowAttendanceSessionModal';

const TOOLTIP_ID = 'attendance_timeline';

function AttendanceTimeline({
  sessions,
  defaultDateFormate,
}: {
  sessions: AttendanceSessionInterface[];
  defaultDateFormate: string;
}) {
  const [selectedSession, setSelectedSession] =
    useState<AttendanceSessionInterface | null>(null);

  const timelineWindow = getTimelineWindow(sessions);
  const ticks = getTimelineTicks(timelineWindow);

  return (
    <>
      <div className='w-full rounded-xl border border-gray-200 bg-white'>
        {/* Hour scale, stays visible while the days scroll */}
        <div
          className={`${TIMELINE_GRID_CLASS} sticky top-0 z-10 h-10 rounded-t-xl border-b border-gray-200 bg-white text-xs text-gray-500`}
        >
          <div className='hidden items-center gap-4 md:flex'>
            <span className='flex items-center gap-1.5'>
              <span className='h-2.5 w-2.5 rounded-[3px] bg-emerald-500' />
              Work
            </span>
            <span className='flex items-center gap-1.5'>
              <span className='h-1 w-3 rounded-full bg-amber-400' />
              Break
            </span>
          </div>
          <div
            className='relative col-span-3 h-4 md:col-span-1'
            aria-hidden='true'
          >
            {ticks.map(({ hour, left, label }) => (
              <span
                key={hour}
                className='absolute top-0 -translate-x-1/2 whitespace-nowrap leading-4 tabular-nums'
                style={{ left: `${left}%` }}
              >
                {label}
              </span>
            ))}
          </div>
          <span className='hidden text-right md:block'>Effective</span>
        </div>

        <ul className='divide-y divide-gray-100'>
          {sessions.map((session) => (
            <AttendanceSessionRow
              key={session.id}
              session={session}
              defaultDateFormate={defaultDateFormate}
              timelineWindow={timelineWindow}
              ticks={ticks}
              tooltipId={TOOLTIP_ID}
              onViewDetails={setSelectedSession}
            />
          ))}
        </ul>
      </div>

      <Tooltip
        id={TOOLTIP_ID}
        opacity={'100'}
        className='z-[15] !bg-gray-900 !text-white text-xs !px-3 !py-1.5 !rounded-lg'
      />

      <ShowAttendanceSessionModal
        session={selectedSession}
        handleCancel={() => setSelectedSession(null)}
      />
    </>
  );
}

export default AttendanceTimeline;
