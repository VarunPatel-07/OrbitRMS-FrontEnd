import { useContext, useEffect, useRef, useState } from 'react';

import {
  NotificationContext,
  NotificationContextApiProps,
} from '@/contexts/notification/NotificationContextApi';
import {
  AttendanceMonthInterface,
  AttendanceStateInterface,
} from '@/interface/Attendance.inteeface';
import { OrgLocationConfigCoordinates } from '@/interface/OrganizationSettings.interface';
import {
  AttendanceMonth,
  formatMonth,
  getDefaultWeekIndex,
  getMonthKey,
  isSameMonth,
  parseDayDate,
  shiftMonth,
} from '@/modules/Attendance/attendance.utils';
import AttendanceHeader from '@/modules/Attendance/AttendanceHeader';
import {
  AttendanceEmptyState,
  AttendanceErrorState,
  AttendanceListSkeleton,
} from '@/modules/Attendance/AttendanceListStates';
import AttendanceMonthBar from '@/modules/Attendance/AttendanceMonthBar';
import AttendanceTable from '@/modules/Attendance/AttendanceTable';

import { useDebounce } from '@/hooks/useDebounce';

import ConfirmModal from '@/components/modals/ConfirmModal';
import {
  endpointObject,
  multipleFetchApi,
  multiplePostApi,
} from '@/utils/api/multipleAPI';
import { GetEndpointBasedType } from '@/utils/helpers/commonHelpers';

function ManageSelfAttendance() {
  const useEffectRef = useRef(false);
  const { handelNotification } = useContext(
    NotificationContext
  ) as NotificationContextApiProps;

  const [modelType, setModelType] = useState<
    'punchIn' | 'punchOut' | 'startBreak' | 'endBreak' | null
  >(null);
  const [attendanceState, setAttendanceState] =
    useState<AttendanceStateInterface>({
      isPunchedIn: false,
      isOnBreak: false,
      punchInTime: '',
      totalBreakHours: 0,
      punchOutTime: '',
    });
  const [isStatusLoading, setIsStatusLoading] = useState<boolean>(true);
  // Redraws the live totals once a minute
  const [, setMinuteTick] = useState(0);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [isPunchInOutBreakLoading, setIsPunchInOutBreakLoading] =
    useState<boolean>(false);
  // Months already fetched. Going back to one of them needs no request.
  const [monthsData, setMonthsData] = useState<
    Record<string, AttendanceMonthInterface>
  >({});
  const [todayKey, setTodayKey] = useState<string | null>(null);
  // null until the user picks a month: the API then answers with the current one
  const [selectedMonth, setSelectedMonth] = useState<AttendanceMonth | null>(
    null
  );
  // null shows the default week of the month
  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number | null>(
    null
  );
  const latestRequestRef = useRef(0);
  const [listStatus, setListStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );

  const handelPunchInOutBreaksWithDebounce = useDebounce(
    async (
      type: 'punchIn' | 'punchOut' | 'startBreak' | 'endBreak',
      data: OrgLocationConfigCoordinates
    ) => {
      const endPointObj: endpointObject[] = [
        {
          endPoint: `attendance/${GetEndpointBasedType(type)?.url}`,
          protected: true,
          data: { location_coordinates: data, is_work_from_home: false },
        },
      ];

      const response = await multiplePostApi(endPointObj);
      const res = response[0];
      setIsPunchInOutBreakLoading(false);
      handelNotification(res, 'top-right');
      if (res?.success) {
        setShowConfirmModal(false);
        fetchStatusWithDebounce();
        // A punch only changes the current month
        fetchMonthlyAttendanceWithDebounce(null);
      }
    },
    100
  );

  const fetchStatusWithDebounce = useDebounce(async () => {
    const endPointObj: endpointObject[] = [
      {
        endPoint: `attendance/session/attendance-status`,
        protected: true,
      },
    ];

    const response = await multipleFetchApi(endPointObj);
    const res = response[0];
    setIsStatusLoading(false);
    if (res?.success) {
      if (res?.data?.current_session) {
        setAttendanceState({
          isPunchedIn: res?.data?.current_session?.is_punched_in,
          isOnBreak: res?.data?.current_session?.is_on_break,
          punchInTime: res?.data?.current_session?.punch_in_time,
          totalBreakHours: res?.data?.current_session?.total_break_hours,
        });
      }
      if (res?.data?.last_session) {
        setAttendanceState({
          isPunchedIn: false,
          isOnBreak: false,
          punchInTime: res?.data?.last_session?.punch_in_time,
          totalBreakHours: res?.data?.last_session?.total_break_hours,
          punchOutTime: res?.data?.last_session?.punch_out_time,
        });
      }
    }
  }, 100);

  const fetchMonthlyAttendanceWithDebounce = useDebounce(
    async (period: AttendanceMonth | null) => {
      const requestId = ++latestRequestRef.current;
      const query = period ? `?month=${period.month}&year=${period.year}` : '';
      const endPointObj: endpointObject[] = [
        {
          endPoint: `attendance/session/punch-in-out/fetch${query}`,
          protected: true,
        },
      ];

      const response = await multipleFetchApi(endPointObj);
      const res = response[0];

      if (res?.success && res?.data) {
        const data: AttendanceMonthInterface = res.data;
        setMonthsData((months) => ({ ...months, [getMonthKey(data)]: data }));
        setTodayKey(data.today);
      }
      // A newer month was requested while this one was loading
      if (requestId !== latestRequestRef.current) return;

      if (res?.success && res?.data) {
        setListStatus('ready');
      } else {
        setListStatus('error');
        handelNotification(res, 'top-right');
      }
    },
    100
  );

  const confirmPunchInOutBreaks = (
    type: 'punchIn' | 'punchOut' | 'startBreak' | 'endBreak'
  ) => {
    setIsPunchInOutBreakLoading(true);
    navigator.geolocation.getCurrentPosition(
      (data) => {
        handelPunchInOutBreaksWithDebounce(type, {
          accuracy: data?.coords?.accuracy,
          latitude: data?.coords?.latitude,
          longitude: data?.coords?.longitude,
        });
      },
      () => {
        setIsPunchInOutBreakLoading(false);
        handelNotification(
          {
            success: false,
            message:
              'Unable to fetch location. Please allow location access and try again.',
          },
          'center'
        );
      }
    );
  };

  const handlePunchIn = (
    type: 'punchIn' | 'punchOut' | 'startBreak' | 'endBreak'
  ) => {
    setModelType(type);
    setShowConfirmModal(true);
  };

  const handleMonthChange = (
    period: AttendanceMonth,
    weekIndex: number | null = null
  ) => {
    // Ignores the status of a request still running for another month
    latestRequestRef.current += 1;
    setSelectedMonth(period);
    setSelectedWeekIndex(weekIndex);

    if (monthsData[getMonthKey(period)]) {
      setListStatus('ready');
      return;
    }
    setListStatus('loading');
    fetchMonthlyAttendanceWithDebounce(period);
  };

  const handleRetry = () => {
    setListStatus('loading');
    fetchStatusWithDebounce();
    fetchMonthlyAttendanceWithDebounce(selectedMonth);
  };

  const handelOnClose = () => {
    setShowConfirmModal(false);
    setModelType(null);
  };
  useEffect(() => {
    if (useEffectRef.current) return;
    useEffectRef.current = true;
    fetchStatusWithDebounce();
    fetchMonthlyAttendanceWithDebounce(null);
  }, []);

  useEffect(() => {
    const interval = setInterval(
      () => setMinuteTick((tick) => tick + 1),
      60000
    );
    return () => clearInterval(interval);
  }, []);

  const today = todayKey ? parseDayDate(todayKey) : new Date();
  const currentMonth = {
    month: today.getMonth() + 1,
    year: today.getFullYear(),
  };
  const shownMonth = selectedMonth ?? currentMonth;
  const monthData = monthsData[getMonthKey(shownMonth)] ?? null;

  const todayData =
    monthsData[getMonthKey(currentMonth)]?.weeks
      .flatMap(({ days }) => days)
      .find(({ date }) => date === todayKey) ?? null;

  const renderAttendanceList = () => {
    // Loaded days stay on screen if a later refresh of the same month fails
    if (!monthData) {
      if (listStatus === 'error')
        return <AttendanceErrorState onRetry={handleRetry} />;
      return <AttendanceListSkeleton />;
    }

    const { weeks } = monthData;
    const hasJoined = weeks.some(({ days }) =>
      days.some(({ status }) => status !== 'not_joined')
    );
    if (!hasJoined)
      return <AttendanceEmptyState monthLabel={formatMonth(shownMonth)} />;

    const weekIndex =
      selectedWeekIndex ?? getDefaultWeekIndex(weeks, monthData.today);
    const isLastWeek = weekIndex === weeks.length - 1;

    return (
      <AttendanceTable
        weeks={weeks}
        weekIndex={weekIndex}
        today={monthData.today}
        onWeekChange={setSelectedWeekIndex}
        onPrevious={() =>
          weekIndex > 0
            ? setSelectedWeekIndex(weekIndex - 1)
            : handleMonthChange(shiftMonth(shownMonth, -1))
        }
        onNext={
          isLastWeek && isSameMonth(shownMonth, currentMonth)
            ? undefined
            : () =>
                isLastWeek
                  ? handleMonthChange(shiftMonth(shownMonth, 1), 0)
                  : setSelectedWeekIndex(weekIndex + 1)
        }
      />
    );
  };

  return (
    <>
      <div className='flex w-full flex-col gap-6 p-6'>
        <AttendanceHeader
          handlePunchIn={handlePunchIn}
          attendanceState={attendanceState}
          isStatusLoading={isStatusLoading}
          todayData={todayData}
        />
        <section className='flex flex-col gap-3' aria-label='History'>
          <AttendanceMonthBar
            shownMonth={shownMonth}
            currentMonth={currentMonth}
            data={monthData}
            onMonthChange={(period) => handleMonthChange(period)}
          />
          {/* As tall as the table, so the empty and error states don't shrink the page */}
          <div className='min-h-[442px]'>{renderAttendanceList()}</div>
        </section>
      </div>

      {modelType && (
        <ConfirmModal
          showConfirmModal={showConfirmModal}
          handelOnClose={handelOnClose}
          loading={isPunchInOutBreakLoading}
          handelConfirm={confirmPunchInOutBreaks}
          modalType={modelType}
          title={`Are you sure you want to ${GetEndpointBasedType(modelType)?.label}?`}
          description='Please confirm your action.'
          secondaryButtonTitle={`Confirm ${GetEndpointBasedType(modelType)?.label}`}
        />
      )}
    </>
  );
}

export default ManageSelfAttendance;
