import { ReactElement, useState } from 'react';

import { LuInbox, LuList } from 'react-icons/lu';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import { useSearchParams } from 'react-router-dom';

import {
  MetaDataInterface,
  SearchBarFilterOptionsInterface,
  UrlEncodedFilterQueryInterface,
} from '@/interface/ComponentProps.interface';
import LeavesPagination from '@/modules/leaves/components/LeavesPagination';
import {
  buildFilterQuery,
  getStatusFilter,
  parseUrlFilters,
  setStatusFilter,
  toFilterQuery,
} from '@/modules/leaves/leaves.utils';

import FilterInput from '@/components/common/table/FilterInput/FilterInput';
import { LEAVE_STATUS_CONFIG } from '@/utils/constants/global.constants';

const SKELETON_ROWS = 6;
const STATUS_TABS = [
  { label: 'All', status: null, icon: LuList },
  ...Object.values(LEAVE_STATUS_CONFIG).map(({ label, icon }) => ({
    label,
    status: label,
    icon,
  })),
];

/**
 * Status buttons, filter, table and paging. Shared by the three tabs.
 * Fills the height that is left: only the rows scroll, so the filter bar and
 * the paging bar are always visible.
 */
function LeaveRequestsSection({
  isFetching,
  rowCount,
  emptyMessage,
  filterColumns,
  onFilterQueryChange,
  metaData,
  recordsPerPage,
  selectedPage,
  onRecordsPerPageChange,
  onPageChange,
  children,
}: {
  isFetching: boolean;
  rowCount: number;
  emptyMessage: string;
  filterColumns: SearchBarFilterOptionsInterface[];
  /** Gets "filter=..." or an empty string */
  onFilterQueryChange: (filterQuery: string) => void;
  metaData: MetaDataInterface;
  recordsPerPage: number | string;
  selectedPage: number;
  onRecordsPerPageChange: (value: number) => void;
  onPageChange: (value: number) => void;
  children: ReactElement;
}) {
  const [searchParams] = useSearchParams();
  const filters = parseUrlFilters(searchParams);
  const activeStatus = getStatusFilter(filters);

  // FilterInput reads its filters only when it mounts, so a status button
  // gives it a new key to show the new filter
  const [filterInput, setFilterInput] = useState<{
    key: number;
    filters: UrlEncodedFilterQueryInterface[];
  }>({ key: 0, filters });

  const handleStatusClick = (status: string | null) => {
    if (status === activeStatus) return;
    const nextFilters = setStatusFilter(filters, status);
    setFilterInput(({ key }) => ({ key: key + 1, filters: nextFilters }));
    onFilterQueryChange(toFilterQuery(nextFilters));
  };

  const renderList = () => {
    if (isFetching)
      return (
        <SkeletonTheme baseColor='#e5e9f1' highlightColor='#f3f5f9'>
          <div role='status' className='min-h-0 grow overflow-hidden'>
            <span className='sr-only'>Loading leave requests</span>
            <div className='h-10 border-y border-[#d9dfe9] bg-[#f7f9fc]' />
            <div className='divide-y divide-[#e9edf4]' aria-hidden='true'>
              {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
                <div
                  key={index}
                  className='flex h-[62px] items-center justify-between px-5'
                >
                  <Skeleton width={170} height={14} />
                  <Skeleton width={60} height={14} />
                  <Skeleton width={110} height={14} />
                  <Skeleton width={170} height={14} />
                  <Skeleton width={74} height={24} borderRadius={5} />
                </div>
              ))}
            </div>
          </div>
        </SkeletonTheme>
      );

    if (rowCount === 0)
      return (
        <div className='flex min-h-0 grow flex-col items-center justify-center gap-1 border-t border-[#d9dfe9] px-5 text-center'>
          <LuInbox
            size={32}
            aria-hidden='true'
            className='mb-2 text-[#8a95a8]'
          />
          <p className='text-base font-semibold text-[#15233b]'>
            {filters.length > 0
              ? 'No matching requests'
              : 'No leave requests yet'}
          </p>
          <p className='text-sm text-[#51607a]'>
            {filters.length > 0
              ? 'Change or clear the filter to see more.'
              : emptyMessage}
          </p>
        </div>
      );

    return children;
  };

  return (
    <section
      aria-label='Leave requests'
      className='flex min-h-[300px] flex-1 flex-col rounded-lg border border-[#d9dfe9] bg-white'
    >
      <div className='flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3.5'>
        <div className='flex flex-wrap gap-2' role='group' aria-label='Status'>
          {STATUS_TABS.map(({ label, status, icon: Icon }) => {
            const isActive = status === activeStatus;
            return (
              <button
                key={label}
                type='button'
                aria-pressed={isActive}
                onClick={() => handleStatusClick(status)}
                className={`flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'border-[#0b5cd6] bg-[#e8f0fe] text-[#0b4bb0]'
                    : 'border-[#c8d0de] bg-white text-[#15233b] hover:bg-[#f3f5f9]'
                }`}
              >
                <Icon size={15} aria-hidden='true' />
                {label}
              </button>
            );
          })}
        </div>
        <div className='min-w-[320px] max-w-[680px] flex-1 rounded-lg border border-[#c8d0de] bg-white focus-within:border-[#0b5cd6]'>
          <FilterInput
            key={filterInput.key}
            filterColumnsArray={filterColumns}
            handelApplyFilterFunc={(filterArray) =>
              onFilterQueryChange(buildFilterQuery(filterArray, filterColumns))
            }
            urlDecodedFilterQuery={filterInput.filters}
          />
        </div>
      </div>
      {renderList()}
      <LeavesPagination
        isFetching={isFetching}
        metaData={metaData}
        rowCount={rowCount}
        recordsPerPage={recordsPerPage}
        selectedPage={selectedPage}
        onRecordsPerPageChange={onRecordsPerPageChange}
        onPageChange={onPageChange}
      />
    </section>
  );
}

export default LeaveRequestsSection;
