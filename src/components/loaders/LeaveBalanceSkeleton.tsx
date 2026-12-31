import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';

import { LeaveBalanceCardLoaderInterface } from '@/interface/LeavesModule.interface';

/** Same size as LeaveBalanceCard, so nothing moves when the data arrives */
const LeaveBalanceSkeleton = ({
  totalNumberOfCards,
}: LeaveBalanceCardLoaderInterface) => {
  return (
    <SkeletonTheme baseColor='#e5e9f1' highlightColor='#f3f5f9'>
      {Array.from({ length: totalNumberOfCards }).map((_, index) => (
        <div
          key={index}
          aria-hidden='true'
          className='h-[89px] min-w-[170px] shrink-0 grow bg-white px-5 py-4'
        >
          <Skeleton width='60%' height={12} />
          <Skeleton width='45%' height={22} className='mt-2' />
        </div>
      ))}
    </SkeletonTheme>
  );
};

export default LeaveBalanceSkeleton;
