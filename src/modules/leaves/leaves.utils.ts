import { IconType } from 'react-icons';
import {
  LuBaby,
  LuCalendarDays,
  LuCoffee,
  LuHeart,
  LuStethoscope,
  LuTreePalm,
  LuWallet,
} from 'react-icons/lu';

import {
  FilterObjectInterface,
  SearchBarFilterOptionsInterface,
  UrlEncodedFilterQueryInterface,
} from '@/interface/ComponentProps.interface';
import { ManageAppliedSelfLeavesInterface } from '@/interface/LeavesModule.interface';

import { OPTION_TYPE } from '@/utils/constants/filterOperators.constants';
import { FilterFieldsTypeEnums } from '@/utils/enums/enums';
import { formatIsoDate } from '@/utils/helpers/commonHelpers';

type LeaveDates = Pick<
  ManageAppliedSelfLeavesInterface,
  'start_date' | 'end_date' | 'start_half' | 'end_half'
>;

export const formatDays = (days: number) =>
  `${days} ${days > 1 ? 'days' : 'day'}`;

/** One date for a single day, otherwise "from – to" */
export const formatLeaveDates = (
  { start_date, end_date }: LeaveDates,
  dateFormat: string
) => {
  const start = formatIsoDate(start_date, dateFormat);
  const end = formatIsoDate(end_date, dateFormat);
  return start === end ? start : `${start} – ${end}`;
};

/** "2027-01-12..." as a local day, without any timezone shift */
export const parseLeaveDate = (date?: string | null) => {
  const match = date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : null;
};

export const formatWeekday = (
  date: string,
  weekday: 'short' | 'long' = 'short'
) => parseLeaveDate(date)?.toLocaleDateString('en-GB', { weekday }) ?? '';

/** "Tue" or "Tue – Thu" */
export const formatWeekdays = ({ start_date, end_date }: LeaveDates) =>
  start_date.slice(0, 10) === end_date.slice(0, 10)
    ? formatWeekday(start_date)
    : `${formatWeekday(start_date)} – ${formatWeekday(end_date)}`;

/** Says which half days are taken. Empty when every day is a full day. */
export const getHalfDayNote = ({
  start_date,
  end_date,
  start_half,
  end_half,
}: LeaveDates) => {
  if (start_date.slice(0, 10) === end_date.slice(0, 10)) {
    if (start_half !== end_half) return '';
    return start_half === 'first_half' ? 'First half only' : 'Second half only';
  }
  return [
    start_half === 'second_half' && 'Starts in second half',
    end_half === 'first_half' && 'Ends in first half',
  ]
    .filter(Boolean)
    .join(', ');
};

/** The "filter=..." part of the url and of the api request. Empty without filters. */
export const toFilterQuery = (filters: UrlEncodedFilterQueryInterface[]) =>
  filters.length ? `filter=${encodeURIComponent(JSON.stringify(filters))}` : '';

export const buildFilterQuery = (
  filterArray: FilterObjectInterface[],
  filterColumns: SearchBarFilterOptionsInterface[]
) =>
  toFilterQuery(
    filterArray.map(({ moduleValue, optionType }) => {
      const fieldType = FilterFieldsTypeEnums[0];
      const operatorType = FilterFieldsTypeEnums[1];
      const valueType = FilterFieldsTypeEnums[2];
      const values = moduleValue.filter(({ type }) => type === valueType);
      const fieldName =
        moduleValue.find(({ type }) => type === fieldType)?.label ?? '';
      // Filters restored from the url have no option type
      const type =
        optionType ??
        filterColumns.find(({ id }) => id === fieldName)?.optionType;

      return {
        field_name: fieldName,
        operator:
          moduleValue.find(({ type }) => type === operatorType)?.label ?? '',
        value:
          type == OPTION_TYPE.MULTI_SELECT
            ? JSON.stringify(values.map(({ value }) => value))
            : (values[values.length - 1]?.value ?? ''),
      };
    })
  );

export const parseUrlFilters = (
  searchParams: URLSearchParams
): UrlEncodedFilterQueryInterface[] => {
  try {
    const filters = JSON.parse(searchParams.get('filter') ?? '[]');
    return Array.isArray(filters) ? filters : [];
  } catch {
    return [];
  }
};

const STATUS_FIELD = 'status';

export const getStatusFilter = (filters: UrlEncodedFilterQueryInterface[]) =>
  filters.find(({ field_name }) => field_name === STATUS_FIELD)?.value ?? null;

/** Replaces the status filter and keeps the others. null means every status. */
export const setStatusFilter = (
  filters: UrlEncodedFilterQueryInterface[],
  status: string | null
) => {
  const others = filters.filter(
    ({ field_name }) => field_name !== STATUS_FIELD
  );
  return status
    ? [...others, { field_name: STATUS_FIELD, operator: 'is', value: status }]
    : others;
};

export const getFilterQueryFromUrl = (searchParams: URLSearchParams) =>
  toFilterQuery(parseUrlFilters(searchParams));

// Every organization names its own leave types, so match on common words
const LEAVE_TYPE_ICONS: [RegExp, IconType][] = [
  [/without pay|unpaid|loss of pay/i, LuWallet],
  [/sick|medical/i, LuStethoscope],
  [/maternity|paternity|parental/i, LuBaby],
  [/bereavement|compassionate/i, LuHeart],
  [/casual/i, LuCoffee],
  [/earned|annual|privilege|vacation|paid/i, LuTreePalm],
];

export const getLeaveTypeIcon = (leaveName?: string): IconType =>
  LEAVE_TYPE_ICONS.find(([words]) => words.test(leaveName ?? ''))?.[1] ??
  LuCalendarDays;
