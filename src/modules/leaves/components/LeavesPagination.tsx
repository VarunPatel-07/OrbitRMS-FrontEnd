import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

import { MetaDataInterface } from '@/interface/ComponentProps.interface';

import DropDown from '@/components/common/DropDown';
import { dropdownMenuArray } from '@/utils/constants/global.constants';

const PAGE_BUTTON_CLASS =
  'flex items-center gap-1 rounded-md border border-[#c8d0de] bg-white px-3 py-1.5 text-sm font-medium text-[#15233b] hover:bg-[#f3f5f9] disabled:cursor-not-allowed disabled:text-[#8a95a8] disabled:hover:bg-white';

function LeavesPagination({
  isFetching,
  metaData,
  rowCount,
  recordsPerPage,
  selectedPage,
  onRecordsPerPageChange,
  onPageChange,
}: {
  isFetching: boolean;
  metaData: MetaDataInterface;
  /** Rows on this page */
  rowCount: number;
  recordsPerPage: number | string;
  selectedPage: number;
  onRecordsPerPageChange: (value: number) => void;
  onPageChange: (value: number) => void;
}) {
  const firstRow = (selectedPage - 1) * Number(recordsPerPage) + 1;
  const total = metaData?.total_data ?? 0;
  const totalPages = Math.max(metaData?.total_pages ?? 1, 1);

  const getRangeText = () => {
    if (isFetching) return 'Loading…';
    if (rowCount === 0) return '0 requests';
    return `${firstRow}–${firstRow + rowCount - 1} of ${total} ${total === 1 ? 'request' : 'requests'}`;
  };

  return (
    <div className='flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-b-lg border-t border-[#d9dfe9] bg-white px-5 py-3 text-[13px] text-[#51607a]'>
      <div className='flex items-center gap-5'>
        <p className='min-w-[150px] tabular-nums'>{getRangeText()}</p>
        <div className='flex items-center gap-2'>
          <span>Rows</span>
          <DropDown
            dropDownSelectedValue={recordsPerPage}
            setDropDownSelectedValue={(value: unknown) =>
              onRecordsPerPageChange(Number(value))
            }
            dropdownMenuArray={dropdownMenuArray}
            dropdownPosition='top'
            maxHeight={100}
            minWidth={64}
          />
        </div>
      </div>
      <nav className='flex items-center gap-2' aria-label='Pages'>
        <span className='mr-2 tabular-nums'>
          Page {selectedPage} of {totalPages}
        </span>
        <button
          type='button'
          className={PAGE_BUTTON_CLASS}
          disabled={isFetching || selectedPage <= 1}
          onClick={() => onPageChange(selectedPage - 1)}
        >
          <LuChevronLeft size={16} aria-hidden='true' />
          Previous
        </button>
        <button
          type='button'
          className={PAGE_BUTTON_CLASS}
          disabled={isFetching || selectedPage >= totalPages}
          onClick={() => onPageChange(selectedPage + 1)}
        >
          Next
          <LuChevronRight size={16} aria-hidden='true' />
        </button>
      </nav>
    </div>
  );
}

export default LeavesPagination;
