import {
  AttendanceDayInterface,
  AttendanceSessionInterface,
  AttendanceWeekInterface,
} from '@/interface/Attendance.inteeface';

import {
  calculateEffectiveBreakHours,
  ParseIsoDateToLocalDate,
} from '@/utils/helpers/commonHelpers';

/** A session the system closed without a punch-out is not ongoing */
export const isSessionOngoing = (session: AttendanceSessionInterface) =>
  session.status === 'active' && !session.punch_out_time;

/** Totals in minutes. An ongoing session is counted up to now. */
export const getSessionTotals = (session: AttendanceSessionInterface) => {
  if (!isSessionOngoing(session)) {
    return {
      gross: session.total_gross_minutes ?? 0,
      breaks: session.total_break_minutes ?? 0,
      effective: session.total_effective_minutes ?? 0,
    };
  }

  const punchIn = ParseIsoDateToLocalDate(session.punch_in_time)?.getTime();
  const gross = punchIn
    ? Math.max(0, Math.floor((Date.now() - punchIn) / 60000))
    : 0;
  const breaks = Math.round(calculateEffectiveBreakHours(session.breaks) * 60);
  return { gross, breaks, effective: Math.max(0, gross - breaks) };
};

export const getDayTotals = (day: AttendanceDayInterface) =>
  day.sessions.map(getSessionTotals).reduce(
    (total, item) => ({
      gross: total.gross + item.gross,
      breaks: total.breaks + item.breaks,
      effective: total.effective + item.effective,
    }),
    { gross: 0, breaks: 0, effective: 0 }
  );

/** The API total leaves out the ongoing session, so sum the days instead */
export const getWorkedMinutes = (weeks: AttendanceWeekInterface[]) =>
  weeks
    .flatMap(({ days }) => days)
    .reduce((total, day) => total + getDayTotals(day).effective, 0);

/** "2026-12-31" as a local date. new Date() would read it as UTC. */
export const parseDayDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const getMonday = (date: Date) =>
  new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - ((date.getDay() + 6) % 7)
  );

const toDateKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

export interface AttendanceWeekSlot {
  date: string;
  /** null when the day belongs to the previous or next month */
  day: AttendanceDayInterface | null;
}

/** Always Monday to Sunday, so every week has the same number of rows */
export const getWeekSlots = ({
  days,
}: AttendanceWeekInterface): AttendanceWeekSlot[] => {
  const monday = getMonday(parseDayDate(days[0].date));

  return Array.from({ length: 7 }, (_, index) => {
    const date = toDateKey(
      new Date(
        monday.getFullYear(),
        monday.getMonth(),
        monday.getDate() + index
      )
    );
    return { date, day: days.find((day) => day.date === date) ?? null };
  });
};

/** "This week" or "Last week". Empty for any other week. */
export const getWeekName = (
  { days }: AttendanceWeekInterface,
  today: string
) => {
  const weeksAgo = Math.round(
    (getMonday(parseDayDate(today)).getTime() -
      getMonday(parseDayDate(days[0].date)).getTime()) /
      (7 * 24 * 60 * 60 * 1000)
  );
  if (weeksAgo === 0) return 'This week';
  if (weeksAgo === 1) return 'Last week';
  return '';
};

/** The week with today in it, or the last week of any other month */
export const getDefaultWeekIndex = (
  weeks: AttendanceWeekInterface[],
  today: string
) => {
  const index = weeks.findIndex(({ days }) =>
    days.some(({ date }) => date === today)
  );
  return index === -1 ? weeks.length - 1 : index;
};

export interface AttendanceMonth {
  month: number;
  year: number;
}

export const shiftMonth = ({ month, year }: AttendanceMonth, by: number) => {
  const date = new Date(year, month - 1 + by, 1);
  return { month: date.getMonth() + 1, year: date.getFullYear() };
};

export const isSameMonth = (a: AttendanceMonth, b: AttendanceMonth) =>
  a.month === b.month && a.year === b.year;

export const formatMonth = ({ month, year }: AttendanceMonth) =>
  new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

export const getMonthKey = ({ month, year }: AttendanceMonth) =>
  `${year}-${month}`;
