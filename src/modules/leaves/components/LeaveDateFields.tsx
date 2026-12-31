import { LuCalendarDays } from 'react-icons/lu';

import { ApplyLeaveForm } from '@/interface/OrganizationSettings.interface';
import { formatDays } from '@/modules/leaves/leaves.utils';

import CommonDatePicker from '@/components/common/CommonDatePicker';
import { getMaxEndDate } from '@/utils/helpers/commonHelpers';
import { LeavesHalfToggleButton } from '@/utils/helpers/helpers';

type HalfDay = 'first_half' | 'second_half';

/** Start and end date side by side, with the total underneath */
function LeaveDateFields({
  values,
  totalDays,
  hasError,
  disabled,
  onDateChange,
  onHalfChange,
}: {
  values: Pick<
    ApplyLeaveForm,
    'start_date' | 'start_half' | 'end_date' | 'end_half' | 'leave_type'
  >;
  totalDays: number;
  hasError: boolean;
  disabled?: boolean;
  onDateChange: (date: Date | null, name: 'start_date' | 'end_date') => void;
  onHalfChange: (name: 'start_half' | 'end_half', half: HalfDay) => void;
}) {
  const { start_date, end_date, start_half, end_half, leave_type } = values;
  const hasBothDates = !!start_date && !!end_date;
  const isWrongOrder = hasBothDates && totalDays <= 0;
  const isInvalid = isWrongOrder || (hasError && !hasBothDates);

  const getMessage = () => {
    if (isWrongOrder) return 'The leave must end after it starts.';
    if (!hasBothDates) return 'Pick a start and end date to see the total.';
    return (
      <>
        <span className='font-bold'>{formatDays(totalDays)}</span> of leave
      </>
    );
  };

  return (
    <div>
      <div className='grid grid-cols-2 gap-4'>
        <div className='space-y-2'>
          <CommonDatePicker
            name='start_date_picker'
            labelFieldName='Start Date'
            isRequiredField
            selectedValue={start_date}
            startDate={start_date}
            endDate={end_date}
            selectsStart
            datePickerPosition='bottom-start'
            onChange={(date: Date | null) => onDateChange(date, 'start_date')}
            disabled={disabled}
          />
          <LeavesHalfToggleButton
            value={start_half}
            name='start_half'
            onSelect={onHalfChange}
            disabled={disabled}
          />
        </div>
        <div className='space-y-2'>
          <CommonDatePicker
            name='end_date_picker'
            labelFieldName='End Date'
            isRequiredField
            selectedValue={end_date}
            startDate={start_date}
            endDate={end_date}
            minDate={start_date ?? undefined}
            maxDate={getMaxEndDate(
              start_date,
              leave_type?.available_leaves || 0
            )}
            selectsEnd
            datePickerPosition='bottom-end'
            onChange={(date: Date | null) => onDateChange(date, 'end_date')}
            disabled={disabled}
          />
          <LeavesHalfToggleButton
            value={end_half}
            name='end_half'
            onSelect={onHalfChange}
            disabled={disabled}
          />
        </div>
      </div>
      <p
        aria-live='polite'
        className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm ${
          isInvalid
            ? 'bg-[#fde4e4] text-[#9b1c1c]'
            : hasBothDates
              ? 'bg-[#eef5f1] text-[#15233b]'
              : 'bg-[#f3f5f9] text-[#51607a]'
        }`}
      >
        <LuCalendarDays size={17} aria-hidden='true' className='shrink-0' />
        <span>{getMessage()}</span>
      </p>
    </div>
  );
}

export default LeaveDateFields;
