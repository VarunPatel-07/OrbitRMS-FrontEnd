import { useContext, useEffect, useRef, useState } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';

import {
   GlobalStateContext,
   GlobalStateContextApiProps,
} from '@/contexts/globalState/GlobalStateContectApi';
import {
   NotificationContext,
   NotificationContextApiProps,
} from '@/contexts/notification/NotificationContextApi';
import {
   MetaDataInterface,
   SearchBarFilterOptionsInterface,
} from '@/interface/ComponentProps.interface';
import {
   LeaveEmployeeData,
   ManageAppliedTeamLeavesInterface,
   ManageTeamOrgLeaveModuleInterface,
   TeamLeaveSummaryDataInterface,
} from '@/interface/LeavesModule.interface';
import { ApplyTeamOrgLeaveForm } from '@/interface/OrganizationSettings.interface';
import LeaveRequestsSection from '@/modules/leaves/components/LeaveRequestsSection';
import LeavesTable from '@/modules/leaves/components/LeavesTable';
import TeamOrgLeaveModuleHeader from '@/modules/leaves/components/TeamOrgLeaveModuleHeader';
import {
   AddEmployeeInSearchFilter,
   AddLeaveTypesInFilterArray,
} from '@/modules/leaves/LeavesModule.helper';
import { TEAMS_ORG_LEAVES_SEARCH_FILTER } from '@/modules/leaves/LeavesSearchFilter';

import { useDebounce } from '@/hooks/useDebounce';

import ApplyOrgTeamLeaveDrawer from '@/components/drawers/ApplyOrgTeamLeaveDrawer';
import ViewLeaveDetailDrawer from '@/components/drawers/ViewLeaveDetailDrawer';
import {
   endpointObject,
   multipleFetchApi,
   multiplePostApi,
   multiplePutApi,
} from '@/utils/api/multipleAPI';
import { INITIAL_META_DATA } from '@/utils/constants/global.constants';
import { formatIsoDate } from '@/utils/helpers/commonHelpers';
import {
   INITIAL_MANAGE_APPLIED_TEAM_LEAVE,
   TEAM_SUMMARY_INITIAL_DATA,
} from '@/utils/initialData/leaves.initial';

import { getFilterQueryFromUrl } from '../leaves.utils';

function ManageTeamAndOrgLeave({
   tab,
   setShowAddLeaveModal,
   showAddLaveModal,
}: ManageTeamOrgLeaveModuleInterface) {
   const { GlobalStateProvider } = useContext(
      GlobalStateContext
   ) as GlobalStateContextApiProps;

   const { handelNotification } = useContext(
      NotificationContext
   ) as NotificationContextApiProps;

   const useEffectRef = useRef(false);

   const [queryParameter] = useSearchParams();

   const navigate = useNavigate();

   const organization =
      GlobalStateProvider?.organization?.general_info?.portal_slug;

   const [recordsPerPage, setRecordsPerPage] = useState<string | number>(10);
   const [selectedPage, setSelectedPage] = useState<number>(1);

   const [appliedLeaves, setAppliedLeaves] = useState<
      ManageAppliedTeamLeavesInterface[]
   >([]);
   const [teamSummaryDetails, setTeamSummaryDetails] =
      useState<TeamLeaveSummaryDataInterface>(TEAM_SUMMARY_INITIAL_DATA);
   const [metaData, setMetaData] =
      useState<MetaDataInterface>(INITIAL_META_DATA);
   const [isFetchingData, setIsFetchingData] = useState<boolean>(true);
   const [leaveDetailData, setLeaveDetailData] =
      useState<ManageAppliedTeamLeavesInterface>(
         INITIAL_MANAGE_APPLIED_TEAM_LEAVE
      );
   const [showLeaveDetailModal, setShowLeaveDetailModal] =
      useState<boolean>(false);
   const [searchFilterArray, setsSearchFilterArray] = useState<
      SearchBarFilterOptionsInterface[]
   >(TEAMS_ORG_LEAVES_SEARCH_FILTER);
   const [loading, setLoading] = useState<boolean>(false);

   const [updateLeaveLoader, setUpdateLeaveLoader] = useState<
      'pending' | 'approved' | 'rejected' | 'cancelled' | null
   >(null);
   const [employeesData, setEmployeesData] = useState<LeaveEmployeeData[]>([]);
   const [fetchingEmplyeeData, setFetchingEmployeeData] =
      useState<boolean>(false);

   const fetchAllLeavesWithDebounce = useDebounce(
      async ({
         page = Number(selectedPage),
         limit = Number(recordsPerPage),
         filterQuery,
      }: {
         page?: number;
         limit?: number;
         filterQuery: string;
      }) => {
         const selectedTab = tab === 'organization' ? 'organization' : 'team';
         const endPointArr: endpointObject[] = [
            {
               endPoint: filterQuery
                  ? `attendance/leaves/${selectedTab}/fetch?page=${page}&limit=${limit}&${filterQuery}`
                  : `attendance/leaves/${selectedTab}/fetch?page=${page}&limit=${limit}`,
               protected: true,
            },
         ];

         const response = await multipleFetchApi(endPointArr);
         const res = response[0];

         if (res?.success) {
            setAppliedLeaves(res?.data?.applied_leaves);
            setTeamSummaryDetails(res?.data?.team_summary);
            setMetaData(res?.metadata);
            setRecordsPerPage(res?.metadata?.record_per_page);
         }
         setIsFetchingData(false);
         setLoading(false);
      },
      100
   );

   const fetchAllTheLeaveTypesWithDebounce = useDebounce(async () => {
      const endPointArr: endpointObject[] = [
         {
            endPoint: `attendance/leaves/types/fetch`,
            protected: true,
         },
         {
            endPoint: `employee/fetch/employee/all?scope=team`,
            protected: true,
         },
      ];

      const response = await multipleFetchApi(endPointArr);
      const leaveTypeData = response[0];
      const employeeData = response[1];

      if (leaveTypeData?.success && leaveTypeData?.data?.length > 0) {
         const structuredArray = AddLeaveTypesInFilterArray(
            'Leave Type',
            leaveTypeData?.data
         );

         setsSearchFilterArray((perv) => [...perv, structuredArray]);
      }

      if (employeeData?.success && employeeData?.data?.length > 0) {
         const AddedEmployeeData = AddEmployeeInSearchFilter(
            'Employee',
            employeeData?.data
         );
         setsSearchFilterArray((perv) => [...perv, AddedEmployeeData]);
      }
   }, 100);

   const fetchNotifyingEmployeeWithDebounce = useDebounce(async () => {
      const endPointObjectArr: endpointObject[] = [
         {
            endPoint:
               tab === 'team'
                  ? 'employee/fetch/employee/all?scope=team'
                  : 'employee/fetch/employee/all?scope=organization',
            protected: true,
         },
      ];

      const response = await multipleFetchApi(endPointObjectArr);
      const res = response[0];
      if (res?.success) {
         setEmployeesData(res?.data);
      }
      setFetchingEmployeeData(false);
   }, 100);

   const updateTheLeaveRequestWithDebounce = useDebounce(
      async (
         leave_id: string,
         leave_status: 'pending' | 'approved' | 'rejected' | 'cancelled'
      ) => {
         const endPointArr: endpointObject[] = [
            {
               endPoint: `attendance/leaves/request/update?id=${leave_id}&status=${leave_status}`,
               protected: true,
            },
         ];

         const response = await multiplePutApi(endPointArr);
         const res = response[0];
         handelNotification(res, 'top-right');
         if (res?.success) {
            setIsFetchingData(true);
            setShowLeaveDetailModal(false);
            setLeaveDetailData(INITIAL_MANAGE_APPLIED_TEAM_LEAVE);
            fetchAllLeavesWithDebounce({
               page: selectedPage,
               limit: recordsPerPage,
               filterQuery: getFilterQueryFromUrl(queryParameter),
            });
         }

         setUpdateLeaveLoader(null);
      },
      100
   );
   const handelApplyLeaveFilter = (filterQuery: string) => {
      const selectedTab = tab === 'organization' ? 'Organization' : 'Team';

      setSelectedPage(1);
      setIsFetchingData(true);
      fetchAllLeavesWithDebounce({ page: 1, filterQuery });
      navigate(
         `/${organization}/leaves?tab=${selectedTab}${filterQuery && `&${filterQuery}`}`
      );
   };

   const updateTheLeaveRequest = (
      leave_id: string,
      leave_status: 'pending' | 'approved' | 'rejected' | 'cancelled'
   ) => {
      setUpdateLeaveLoader(leave_status);
      updateTheLeaveRequestWithDebounce(leave_id, leave_status);
   };

   const handelClickOnRecordPerPage = (value: string | number) => {
      setRecordsPerPage(value);
      setSelectedPage(1);
      setIsFetchingData(true);
      fetchAllLeavesWithDebounce({
         page: 1,
         limit: value,
         filterQuery: getFilterQueryFromUrl(queryParameter),
      });
   };

   const handelClickOnPaginationButtons = (value: number) => {
      setSelectedPage(value);
      setIsFetchingData(true);
      fetchAllLeavesWithDebounce({
         page: value,
         filterQuery: getFilterQueryFromUrl(queryParameter),
      });
   };

   const addLeaveTypeWithDebounce = useDebounce(
      async (data: ApplyTeamOrgLeaveForm, callback?: () => void) => {
         if (!data?.leave_type) return;
         const multipartFormData = new FormData();
         multipartFormData.append(
            'leave_type_id',
            data?.leave_type?.leave_type_id
         );
         if (data?.start_date) {
            multipartFormData.append(
               'start_date',
               formatIsoDate(data?.start_date, 'YYYY-MM-DD')
            );
         }
         multipartFormData.append('start_half', data.start_half);
         if (data?.end_date) {
            multipartFormData.append(
               'end_date',
               formatIsoDate(data?.end_date, 'YYYY-MM-DD')
            );
         }

         multipartFormData.append('end_half', data.end_half);
         multipartFormData.append('current_date', data.current_date);
         multipartFormData.append('description', data.description);
         data?.documents?.map((item) => {
            multipartFormData.append('documents', item.file);
         });
         data?.reporting_to_employee?.map((item) =>
            multipartFormData.append('notify_to', item.id)
         );
         // if(data?.reporting_to_employee){

         // }
         const endPointArr: endpointObject[] = [
            {
               endPoint: `attendance/leave/apply?employee-id=${data?.selectedEmployee?.id}`,
               protected: true,
               data: multipartFormData,
               header: {
                  'Content-Type': 'multipart/form-data',
               },
            },
         ];

         const response = await multiplePostApi(endPointArr);
         const res = response[0];
         setLoading(false);
         if (res?.success) {
            if (callback) callback();

            setShowAddLeaveModal(false);
            fetchAllLeavesWithDebounce({
               page: selectedPage,
               limit: recordsPerPage,
               filterQuery: getFilterQueryFromUrl(queryParameter),
            });
         }
         handelNotification(res, 'center');
      },
      100
   );

   const onApply = (formData: ApplyTeamOrgLeaveForm, callBack: () => void) => {
      setLoading(true);
      addLeaveTypeWithDebounce(formData, callBack);
   };

   const toggleViewLeaveDetails = (
      leaveData?: ManageAppliedTeamLeavesInterface
   ) => {
      if (leaveData) {
         setLeaveDetailData(leaveData);
         setShowLeaveDetailModal(true);
      } else {
         setLeaveDetailData(INITIAL_MANAGE_APPLIED_TEAM_LEAVE);
         setShowLeaveDetailModal(false);
      }
   };

   const dateFormat =
      GlobalStateProvider?.organization?.organization_settings
         ?.default_dateformat;

   useEffect(() => {
      if (useEffectRef.current) return;
      useEffectRef.current = true;

      fetchAllLeavesWithDebounce({
         page: 1,
         limit: recordsPerPage,
         filterQuery: getFilterQueryFromUrl(queryParameter),
      });
      fetchAllTheLeaveTypesWithDebounce();
   }, [fetchAllLeavesWithDebounce, queryParameter]);

   useEffect(() => {
      if (showAddLaveModal) {
         setFetchingEmployeeData(true);
         fetchNotifyingEmployeeWithDebounce();
      }
   }, [showAddLaveModal]);

   return (
      <>
         <div className='flex h-full flex-col gap-4 px-6 py-5'>
            <TeamOrgLeaveModuleHeader
               data={teamSummaryDetails}
               isLoading={isFetchingData}
            />

            <LeaveRequestsSection
               isFetching={isFetchingData}
               rowCount={appliedLeaves.length}
               emptyMessage='Requests from your people will appear here.'
               filterColumns={searchFilterArray}
               onFilterQueryChange={handelApplyLeaveFilter}
               metaData={metaData}
               recordsPerPage={recordsPerPage}
               selectedPage={selectedPage}
               onRecordsPerPageChange={handelClickOnRecordPerPage}
               onPageChange={handelClickOnPaginationButtons}
            >
               <LeavesTable
                  canReview
                  leaves={appliedLeaves}
                  dateFormat={dateFormat}
                  onView={toggleViewLeaveDetails}
               />
            </LeaveRequestsSection>
         </div>

         <ApplyOrgTeamLeaveDrawer
            title={
               tab === 'organization'
                  ? 'Apply Leave For Org Member'
                  : 'Apply Leave For Team Member'
            }
            setShowModal={setShowAddLeaveModal}
            showModal={showAddLaveModal}
            employeesData={employeesData}
            loading={fetchingEmplyeeData || loading}
            onApply={onApply}
         />

         <ViewLeaveDetailDrawer
            leaveDetails={leaveDetailData}
            defaultDateFormate={dateFormat}
            showModal={showLeaveDetailModal}
            toggleViewLeaveDetails={toggleViewLeaveDetails}
            updateTheLeaveRequest={updateTheLeaveRequest}
            updateLeaveLoader={updateLeaveLoader}
         />
      </>
   );
}

export default ManageTeamAndOrgLeave;
