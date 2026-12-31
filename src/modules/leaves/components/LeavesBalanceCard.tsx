import { LeaveBalanceCardProps } from '@/interface/OrganizationSettings.interface';
import SummaryCell from '@/modules/leaves/components/SummaryCell';
import { getLeaveTypeIcon } from '@/modules/leaves/leaves.utils';

/** One cell of the balance strip */
export const LeaveBalanceCard = ({ leaveData }: LeaveBalanceCardProps) => {
  const { available_leaves, leave_name, description, max_number_of_leave } =
    leaveData;

  return (
    <SummaryCell
      label={leave_name}
      title={description ? `${leave_name}: ${description}` : leave_name}
      value={available_leaves}
      note={`of ${max_number_of_leave} left`}
      Icon={getLeaveTypeIcon(leave_name)}
    />
  );
};
