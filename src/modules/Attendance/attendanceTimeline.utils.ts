import { AttendanceSessionInterface } from '@/interface/Attendance.inteeface';

import {
  ParseIsoDateToLocalDate,
  renderFormateTime,
} from '@/utils/helpers/commonHelpers';

const MINUTES_IN_DAY = 24 * 60;
const TICK_STEP_HOURS = 2;
const WIDE_TICK_STEP_HOURS = 4;

// The scale never gets narrower than this, so a short day looks short
const DEFAULT_START_HOUR = 8;
const DEFAULT_END_HOUR = 20;

/** Visible part of the day, in hours since local midnight. Shared by every row. */
export interface TimelineWindow {
  startHour: number;
  endHour: number;
}

export interface TimelineSegment {
  key: string;
  type: 'work' | 'break';
  /** Minutes since local midnight of the punch-in day */
  start: number;
  end: number;
  label: string;
}

/** Shared by the hour scale, the rows and the skeleton so their columns line up */
export const TIMELINE_GRID_CLASS =
  'grid grid-cols-[minmax(0,1fr)_auto_32px] md:grid-cols-[172px_minmax(0,1fr)_104px_32px] items-center gap-x-6 px-5';

const getSessionRange = (session: AttendanceSessionInterface) => {
  const punchIn = ParseIsoDateToLocalDate(session.punch_in_time);
  if (!punchIn || Number.isNaN(punchIn.getTime())) return null;

  const dayStart = new Date(punchIn).setHours(0, 0, 0, 0);
  const toMinutes = (time: number) => (time - dayStart) / 60000;
  const punchOut = session.punch_out_time
    ? ParseIsoDateToLocalDate(session.punch_out_time)?.getTime()
    : Date.now();

  const start = toMinutes(punchIn.getTime());
  const end = Math.max(start, toMinutes(punchOut || punchIn.getTime()));

  return { start, end, toMinutes };
};

/** Smallest even-hour window that fits every session, capped at midnight */
export const getTimelineWindow = (
  sessions: AttendanceSessionInterface[]
): TimelineWindow => {
  let startHour = DEFAULT_START_HOUR;
  let endHour = DEFAULT_END_HOUR;

  sessions.forEach((session) => {
    const range = getSessionRange(session);
    if (!range) return;
    const end = Math.min(range.end, MINUTES_IN_DAY);
    startHour = Math.min(startHour, Math.floor(range.start / 120) * 2);
    endHour = Math.max(endHour, Math.ceil(end / 120) * 2);
  });

  return { startHour, endHour };
};

export const getTimelineTicks = ({ startHour, endHour }: TimelineWindow) => {
  const span = endHour - startHour;
  const step = span > 16 ? WIDE_TICK_STEP_HOURS : TICK_STEP_HOURS;
  const ticks = [];

  for (let hour = startHour; hour <= endHour; hour += step) {
    const hourOfDay = hour % 24;
    ticks.push({
      hour,
      left: ((hour - startHour) / span) * 100,
      label: `${hourOfDay % 12 || 12} ${hourOfDay < 12 ? 'am' : 'pm'}`,
    });
  }
  return ticks;
};

/** Split a session into alternating work and break stretches */
export const getSessionSegments = (
  session: AttendanceSessionInterface
): TimelineSegment[] => {
  const range = getSessionRange(session);
  if (!range) return [];

  const { start, end, toMinutes } = range;
  const segments: TimelineSegment[] = [];
  let cursor = start;
  let cursorLabel = renderFormateTime(session.punch_in_time);

  const pushWork = (until: number, untilLabel: string) => {
    if (until <= cursor) return;
    segments.push({
      key: `work_${segments.length}`,
      type: 'work',
      start: cursor,
      end: until,
      label: `Working ${cursorLabel} – ${untilLabel}`,
    });
  };

  const breaks = (session.breaks ?? [])
    .flatMap((item) => {
      const from = ParseIsoDateToLocalDate(item.break_start_time)?.getTime();
      if (!from) return [];
      const to = ParseIsoDateToLocalDate(item.break_end_time)?.getTime();
      return [
        {
          id: item.id,
          from: Math.max(start, toMinutes(from)),
          to: to ? Math.min(end, toMinutes(to)) : end,
          fromLabel: renderFormateTime(item.break_start_time),
          toLabel: to ? renderFormateTime(item.break_end_time) : 'now',
        },
      ];
    })
    .sort((a, b) => a.from - b.from);

  breaks.forEach((item) => {
    if (item.to < item.from) return;
    pushWork(item.from, item.fromLabel);
    segments.push({
      key: item.id,
      type: 'break',
      start: item.from,
      end: item.to,
      label: `Break ${item.fromLabel} – ${item.toLabel}`,
    });
    if (item.to >= cursor) {
      cursor = item.to;
      cursorLabel = item.toLabel;
    }
  });

  pushWork(
    end,
    session.punch_out_time ? renderFormateTime(session.punch_out_time) : 'now'
  );

  return segments;
};

/** Position on the shared scale, or null when it falls outside the window */
export const getSegmentPosition = (
  { start, end }: Pick<TimelineSegment, 'start' | 'end'>,
  { startHour, endHour }: TimelineWindow
) => {
  const windowStart = startHour * 60;
  const windowEnd = endHour * 60;
  if (start >= windowEnd) return null;

  const span = windowEnd - windowStart;
  return {
    left: ((start - windowStart) / span) * 100,
    width: ((Math.min(end, windowEnd) - start) / span) * 100,
  };
};

/** Number of midnights the session crossed, for the "+1" next to punch-out */
export const getDaysCrossed = (session: AttendanceSessionInterface) => {
  if (!session.punch_out_time) return 0;
  const range = getSessionRange(session);
  return range ? Math.floor(range.end / MINUTES_IN_DAY) : 0;
};
