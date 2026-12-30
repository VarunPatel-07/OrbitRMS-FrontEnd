import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';

import 'react-loading-skeleton/dist/skeleton.css';

import { TIMELINE_GRID_CLASS } from '@/modules/Attendance/attendanceTimeline.utils';

import TableNoDataFound from '@/components/common/table/TableNoDataFound';

const PRIMARY_BUTTON_CLASS =
  'bg-black text-white px-4 py-2 text-sm rounded-md font-semibold';

// Break position on each sample timeline, as percentages of the session
const SAMPLE_ROWS = [
  { breakAt: 44, breakWidth: 10, className: 'opacity-40 scale-[0.94]' },
  { breakAt: 38, breakWidth: 14, className: 'shadow-sm' },
  { breakAt: 50, breakWidth: 8, className: 'opacity-40 scale-[0.94]' },
];

/** Faint outline of the session rows that will fill this list. Hidden on short windows. */
function SampleRows() {
  return (
    <div
      className='hidden w-[340px] max-w-full space-y-2 [@media(min-height:780px)]:block'
      aria-hidden='true'
    >
      {SAMPLE_ROWS.map(({ breakAt, breakWidth, className }, index) => (
        <div
          key={index}
          className={`flex items-center gap-4 rounded-xl border border-gray-200 bg-white px-4 py-3.5 ${className}`}
        >
          <span className='h-2 w-12 rounded-full bg-gray-300' />
          <span className='flex flex-1 items-center gap-0.5'>
            <span
              className='h-2.5 rounded-[3px] bg-emerald-500'
              style={{ width: `${breakAt}%` }}
            />
            <span
              className='h-1 rounded-full bg-amber-400'
              style={{ width: `${breakWidth}%` }}
            />
            <span className='h-2.5 flex-1 rounded-[3px] bg-emerald-500' />
          </span>
          <span className='h-2 w-9 rounded-full bg-gray-300' />
        </div>
      ))}
    </div>
  );
}

export function AttendanceEmptyState({
  isPunchedIn,
  onPunchIn,
}: {
  isPunchedIn: boolean;
  onPunchIn: () => void;
}) {
  return (
    <TableNoDataFound
      tableWrapperClass='border-0 max-h-full'
      defaultAnimation={<SampleRows />}
      notFoundTitle='No attendance records to show'
      notFoundMessage={
        isPunchedIn
          ? 'Your hours and breaks will appear here.'
          : 'Your hours and breaks appear here after you punch in.'
      }
      notFoundOptionsButtonsArray={
        isPunchedIn
          ? []
          : [
              {
                buttonTitle: 'Punch In',
                classNames: PRIMARY_BUTTON_CLASS,
                onclickFunction: onPunchIn,
              },
            ]
      }
    />
  );
}

export function AttendanceErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <TableNoDataFound
      tableWrapperClass='border-0 max-h-full'
      defaultAnimation={<></>}
      notFoundTitle='We couldn’t load your attendance'
      notFoundMessage='Check your connection and try again.'
      notFoundOptionsButtonsArray={[
        {
          buttonTitle: 'Try again',
          classNames: PRIMARY_BUTTON_CLASS,
          onclickFunction: onRetry,
        },
      ]}
    />
  );
}

export function AttendanceListSkeleton() {
  return (
    <SkeletonTheme baseColor='#e5e7eb' highlightColor='#f3f4f6'>
      <div
        className='w-full rounded-xl border border-gray-200 bg-white'
        role='status'
      >
        <span className='sr-only'>Loading attendance</span>
        <div className='h-10 border-b border-gray-200' />
        <div className='divide-y divide-gray-100' aria-hidden='true'>
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className={`${TIMELINE_GRID_CLASS} py-[7px]`}>
              <div>
                <Skeleton width={80} height={12} />
                <Skeleton width={128} height={10} />
              </div>
              <div className='order-last col-span-3 md:order-none md:col-span-1'>
                <Skeleton height={14} />
              </div>
              <div className='text-right'>
                <Skeleton width={56} height={12} />
                <Skeleton width={72} height={10} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonTheme>
  );
}
