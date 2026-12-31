import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';

import 'react-loading-skeleton/dist/skeleton.css';

import TableNoDataFound from '@/components/common/table/TableNoDataFound';

const PRIMARY_BUTTON_CLASS =
  'bg-black text-white px-4 py-2 text-sm rounded-md font-semibold';

const SAMPLE_ROW_CLASSES = [
  'opacity-40 scale-[0.94]',
  'shadow-sm',
  'opacity-40 scale-[0.94]',
];

/** Faint outline of the rows that will fill this list. Hidden on short windows. */
function SampleRows() {
  return (
    <div
      className='hidden w-[340px] max-w-full space-y-2 [@media(min-height:780px)]:block'
      aria-hidden='true'
    >
      {SAMPLE_ROW_CLASSES.map((className, index) => (
        <div
          key={index}
          className={`flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3.5 ${className}`}
        >
          <span className='h-2 w-14 rounded-full bg-gray-300' />
          <span className='h-4 w-14 rounded-full bg-emerald-100' />
          <span className='h-2 w-10 rounded-full bg-gray-200' />
          <span className='h-2 w-10 rounded-full bg-gray-200' />
          <span className='h-2 w-10 rounded-full bg-gray-300' />
        </div>
      ))}
    </div>
  );
}

export function AttendanceEmptyState({ monthLabel }: { monthLabel: string }) {
  return (
    <TableNoDataFound
      tableWrapperClass='border-0 max-h-full min-h-[442px] flex items-center'
      defaultAnimation={<SampleRows />}
      notFoundTitle={`No attendance in ${monthLabel}`}
      notFoundMessage='Your records start from the day you joined.'
      notFoundOptionsButtonsArray={[]}
    />
  );
}

export function AttendanceErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <TableNoDataFound
      tableWrapperClass='border-0 max-h-full min-h-[442px] flex items-center'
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
        className='w-full rounded-xl border border-gray-300 bg-white'
        role='status'
      >
        <span className='sr-only'>Loading attendance</span>
        {/* Same heights as AttendanceTable, so nothing moves when data arrives */}
        <div
          className='flex h-16 items-center justify-between border-b border-gray-200 px-5'
          aria-hidden='true'
        >
          <Skeleton width={180} height={20} />
          <Skeleton width={260} height={32} />
        </div>
        <div className='h-10 border-b border-gray-200 bg-gray-50' />
        <div aria-hidden='true'>
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className='flex h-12 items-center justify-between border-b border-gray-200 px-5 last:border-b-0'
            >
              <Skeleton width={96} height={14} />
              <Skeleton width={72} height={22} borderRadius={999} />
              <Skeleton width={64} height={14} />
              <Skeleton width={64} height={14} />
              <Skeleton width={56} height={14} />
              <Skeleton width={64} height={14} />
            </div>
          ))}
        </div>
      </div>
    </SkeletonTheme>
  );
}
