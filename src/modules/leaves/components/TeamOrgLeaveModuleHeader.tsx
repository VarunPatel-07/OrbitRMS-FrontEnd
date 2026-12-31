import {
  LuBan,
  LuCalendarCheck,
  LuClock,
  LuUsers,
  LuZap,
} from 'react-icons/lu';

import { TeamOrgLeaveModuleHeaderInterface } from '@/interface/LeavesModule.interface';
import SummaryCell from '@/modules/leaves/components/SummaryCell';
import SummaryStrip from '@/modules/leaves/components/SummaryStrip';

function TeamOrgLeaveModuleHeader({
  data,
  isLoading,
}: TeamOrgLeaveModuleHeaderInterface) {
  return (
    <SummaryStrip label='Summary'>
      <SummaryCell
        label='Waiting for approval'
        value={data.pending_leaves}
        Icon={LuClock}
        tone='amber'
        isLoading={isLoading}
      />
      <SummaryCell
        label='On leave today'
        value={data.employees_on_leave}
        note={`of ${data.total_employees} people`}
        Icon={LuUsers}
        isLoading={isLoading}
      />
      <SummaryCell
        label='Planned'
        value={data.planned_leaves}
        Icon={LuCalendarCheck}
        tone='green'
        isLoading={isLoading}
      />
      <SummaryCell
        label='Unplanned'
        value={data.unplanned_leaves}
        Icon={LuZap}
        tone='red'
        isLoading={isLoading}
      />
      <SummaryCell
        label='Cancelled'
        value={data.cancelled_leaves}
        Icon={LuBan}
        tone='grey'
        isLoading={isLoading}
      />
    </SummaryStrip>
  );
}

export default TeamOrgLeaveModuleHeader;
