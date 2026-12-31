import { LeaveBalanceInterface } from '@/interface/OrganizationSettings.interface';

import SearchDrop from '@/components/common/SearchDrop';

const renderOption = ({ data }: { data: LeaveBalanceInterface }) => (
  <span className='flex items-center justify-between gap-3 text-sm'>
    <span className='truncate'>{data.leave_name}</span>
    <span className='shrink-0 text-[13px] tabular-nums'>
      {data.available_leaves > 0
        ? `${data.available_leaves} left`
        : 'None left'}
    </span>
  </span>
);

/** Leave type dropdown. Shows full names with the days left, not codes. */
function LeaveTypeField({
  leaveTypes,
  selected,
  onSelect,
  placeholder = 'Select Leave Type',
  disabled,
  errorMessage,
}: {
  leaveTypes: LeaveBalanceInterface[];
  selected: LeaveBalanceInterface | null;
  onSelect: (leaveType: LeaveBalanceInterface) => void;
  placeholder?: string;
  disabled?: boolean;
  errorMessage?: string;
}) {
  return (
    <div>
      <SearchDrop
        emptyDataMessage='No leave types found'
        position='bottom'
        searchKey='leave_name'
        labelFieldName='Leave Type'
        placeHolderName={placeholder}
        options={leaveTypes}
        selectedValue={selected ?? ''}
        onSelectValBtn={(value) => {
          if (typeof value === 'object')
            onSelect(value as LeaveBalanceInterface);
        }}
        isRequiredField
        disabled={disabled}
        className='disabled:!border-[#c8d0de] disabled:!bg-[#f3f5f9]'
        CustomElement={renderOption}
      />
      {errorMessage && (
        <p className='mt-1.5 text-sm font-medium text-rose-700'>
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default LeaveTypeField;
