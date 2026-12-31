import Skeleton from 'react-loading-skeleton';

import {
  AttendanceDayInterface,
  AttendanceStateInterface,
} from '@/interface/Attendance.inteeface';
import { getDayTotals } from '@/modules/Attendance/attendance.utils';

import Button from '@/components/common/Button';
import RenderCurrentTimeCard from '@/components/RenderCurrentTimeCard';
import {
  formatDurationString,
  ParseIsoDateToLocalDate,
  renderFormateTime,
} from '@/utils/helpers/commonHelpers';

const BUTTON_CLASS =
  'h-11 whitespace-nowrap rounded-lg border px-5 text-sm font-semibold transition-[transform,background-color] duration-150 ease-out active:scale-[0.97]';
// One solid button at a time: the step the user most likely wants next
const PRIMARY_CLASS = `${BUTTON_CLASS} border-black bg-black text-white hover:bg-gray-800`;
const SECONDARY_CLASS = `${BUTTON_CLASS} border-gray-400 bg-white text-gray-900 hover:bg-gray-100`;
const PUNCH_OUT_CLASS = `${BUTTON_CLASS} border-rose-700 bg-rose-700 text-white hover:bg-rose-800`;

const getStatus = (
  { isPunchedIn, isOnBreak, punchInTime }: AttendanceStateInterface,
  todayData: AttendanceDayInterface | null
) => {
  if (isPunchedIn && isOnBreak)
    return { label: 'On a break', dot: 'bg-amber-500' };
  if (isPunchedIn)
    return {
      label: `Working since ${renderFormateTime(punchInTime)}`,
      dot: 'bg-emerald-600',
    };

  const sessions = todayData?.sessions ?? [];
  const lastPunchOut = sessions[sessions.length - 1]?.punch_out_time;
  return {
    label: lastPunchOut
      ? `Punched out at ${renderFormateTime(lastPunchOut)}`
      : 'Not punched in',
    dot: 'bg-gray-500',
  };
};

const getTotals = (
  state: AttendanceStateInterface,
  todayData: AttendanceDayInterface | null
) => {
  if (todayData?.sessions.length)
    return { label: 'Worked today', ...getDayTotals(todayData) };

  // Punched in before midnight, or today's data could not be loaded
  const punchIn = state.isPunchedIn
    ? ParseIsoDateToLocalDate(state.punchInTime)?.getTime()
    : null;
  if (punchIn) {
    const gross = Math.max(0, Math.floor((Date.now() - punchIn) / 60000));
    const breaks = Math.round((state.totalBreakHours || 0) * 60);
    return {
      label: 'Worked this session',
      gross,
      breaks,
      effective: Math.max(0, gross - breaks),
    };
  }

  return todayData
    ? { label: 'Worked today', gross: 0, breaks: 0, effective: 0 }
    : null;
};

function AttendanceHeader({
  attendanceState,
  isStatusLoading,
  todayData,
  handlePunchIn,
}: {
  attendanceState: AttendanceStateInterface;
  isStatusLoading: boolean;
  /** null until the current month is loaded */
  todayData: AttendanceDayInterface | null;
  handlePunchIn: (
    type: 'punchIn' | 'punchOut' | 'startBreak' | 'endBreak'
  ) => void;
}) {
  const { isPunchedIn, isOnBreak } = attendanceState;
  const status = getStatus(attendanceState, todayData);
  const totals = getTotals(attendanceState, todayData);
  const formatTotal = (minutes?: number) =>
    minutes === undefined ? '–' : formatDurationString(minutes);

  const renderActions = () => {
    // Showing "Punch In" before the status is known could be wrong
    if (isStatusLoading)
      return <Skeleton width={112} height={44} borderRadius={8} />;
    if (!isPunchedIn)
      return (
        <Button
          type='button'
          className={PRIMARY_CLASS}
          onClick={() => handlePunchIn('punchIn')}
        >
          Punch In
        </Button>
      );
    return (
      <>
        <Button
          type='button'
          className={isOnBreak ? PRIMARY_CLASS : SECONDARY_CLASS}
          onClick={() => handlePunchIn(isOnBreak ? 'endBreak' : 'startBreak')}
        >
          {isOnBreak ? 'End Break' : 'Start Break'}
        </Button>
        <Button
          type='button'
          className={isOnBreak ? SECONDARY_CLASS : PUNCH_OUT_CLASS}
          onClick={() => handlePunchIn('punchOut')}
        >
          Punch Out
        </Button>
      </>
    );
  };

  return (
    <section
      className='flex w-full flex-wrap items-center justify-between gap-x-10 gap-y-5 rounded-xl border border-gray-300 bg-gray-50 px-6 py-5'
      aria-label='Today'
    >
      <div className='flex flex-wrap items-end gap-x-10 gap-y-4'>
        <div>
          <p
            className='flex h-5 items-center gap-2 text-sm font-semibold text-gray-900'
            aria-live='polite'
          >
            {isStatusLoading ? (
              <Skeleton width={150} height={14} />
            ) : (
              <>
                <span className={`h-2.5 w-2.5 rounded-full ${status.dot}`} />
                {status.label}
              </>
            )}
          </p>
          <p className='mt-2 flex items-baseline gap-2'>
            <span className='text-4xl font-bold leading-none tracking-tight tabular-nums text-gray-900'>
              {formatTotal(totals?.effective)}
            </span>
            <span className='text-sm text-gray-700'>
              {totals?.label ?? 'Worked today'}
            </span>
          </p>
        </div>
        <dl className='flex gap-8 text-sm'>
          {[
            { label: 'Time at work', value: totals?.gross },
            { label: 'Break', value: totals?.breaks },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt className='text-gray-700'>{label}</dt>
              <dd className='mt-0.5 text-base font-semibold leading-none tabular-nums text-gray-900'>
                {formatTotal(value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
        <RenderCurrentTimeCard />
        <div className='flex items-center gap-3'>{renderActions()}</div>
      </div>
    </section>
  );
}

export default AttendanceHeader;
