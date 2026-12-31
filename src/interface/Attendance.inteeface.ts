export interface AttendanceStateInterface {
  isPunchedIn: boolean;
  isOnBreak: boolean;
  punchInTime: string;
  totalBreakHours: number;
  punchOutTime?: string;
}

export type AttendanceRecordStatus = 'active' | 'completed' | 'system_ended';

export type AttendanceDayStatus =
  | 'present'
  | 'half_day'
  | 'holiday'
  | 'weekly_off'
  | 'on_leave'
  | 'not_punched_in' // today only
  | 'absent' // past days only
  | 'upcoming'
  | 'not_joined';

export type AttendanceLeaveHalf = 'first_half' | 'second_half';

export interface AttendanceBreaksInterface {
  id: string;
  session_id: string;
  break_start_time: string;
  break_end_time: string | null;
  /** Minutes. Same value as total_break_minutes */
  break_duration: number | null;
  total_break_minutes: number | null;
  is_mislinious: boolean;

  // stored as stringified JSON in your DB
  punch_in_coordinates: string | null;
  punch_out_coordinates: string | null;

  status: AttendanceRecordStatus;
}

export interface AttendanceSessionInterface {
  id: string;
  user_id: string;

  punch_in_time: string;
  punch_out_time: string | null;

  punch_in_coordinates: string;
  punch_out_coordinates: string | null;

  is_mislinious: boolean;
  is_work_from_home: boolean;

  status: AttendanceRecordStatus;

  // Stay 0 until the session is completed
  total_gross_minutes: number | null;
  total_break_minutes: number | null;
  total_effective_minutes: number | null;

  is_regularize_required: boolean;
  session_completed: boolean;

  created_at: string;
  updated_at: string | null;

  breaks: AttendanceBreaksInterface[];
}

export interface AttendanceSummaryInterface {
  present: number;
  half_day: number;
  absent: number;
  on_leave: number;
  /** Completed sessions only */
  worked_minutes: number;
}

export interface AttendanceDayInterface {
  /** YYYY-MM-DD in the organization timezone */
  date: string;
  status: AttendanceDayStatus;
  worked_minutes: number;
  holiday_name: string | null;
  leave_halves: AttendanceLeaveHalf[];
  sessions: AttendanceSessionInterface[];
}

export interface AttendanceWeekInterface {
  week_number: number;
  start_date: string;
  end_date: string;
  summary: AttendanceSummaryInterface;
  days: AttendanceDayInterface[];
}

/** Response data of attendance/session/punch-in-out/fetch */
export interface AttendanceMonthInterface {
  month: number;
  year: number;
  /** YYYY-MM-DD in the organization timezone */
  today: string;
  summary: AttendanceSummaryInterface;
  weeks: AttendanceWeekInterface[];
}
