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
   ManageAppliedSelfLeavesInterface,
   ManageSelfLeaveModuleInterface,
} from '@/interface/LeavesModule.interface';
import {
   ApplyLeaveForm,
   LeaveBalanceInterface,
} from '@/interface/OrganizationSettings.interface';
import LeaveRequestsSection from '@/modules/leaves/components/LeaveRequestsSection';
import { LeaveBalanceCard } from '@/modules/leaves/components/LeavesBalanceCard';
import LeavesTable from '@/modules/leaves/components/LeavesTable';
import SummaryStrip from '@/modules/leaves/components/SummaryStrip';

import { useDebounce } from '@/hooks/useDebounce';

import ApplyLeaveDrawer from '@/components/drawers/ApplyLeaveDrawer';
import ViewLeaveDetailDrawer from '@/components/drawers/ViewLeaveDetailDrawer';
import LeaveBalanceSkeleton from '@/components/loaders/LeaveBalanceSkeleton';
import {
   endpointObject,
   multipleFetchApi,
   multiplePostApi,
   multiplePutApi,
} from '@/utils/api/multipleAPI';
import { INITIAL_META_DATA } from '@/utils/constants/global.constants';
import { formatIsoDate } from '@/utils/helpers/commonHelpers';
import { INITIAL_MANAGE_APPLIED_SELF_LEAVE } from '@/utils/initialData/leaves.initial';

import { getFilterQueryFromUrl } from '../leaves.utils';
import { AddLeaveTypesInFilterArray } from '../LeavesModule.helper';
import { SELF_LEAVES_SEARCH_FILTER } from '../LeavesSearchFilter';

function ManageSelfLeave({
   setShowAddLeaveModal,
   showAddLaveModal,
}: ManageSelfLeaveModuleInterface) {
   const { GlobalStateProvider } = useContext(
      GlobalStateContext
   ) as GlobalStateContextApiProps;
   const { handelNotification } = useContext(
      NotificationContext
   ) as NotificationContextApiProps;

   const [queryParameter] = useSearchParams();

   const navigate = useNavigate();

   const useEffectRef = useRef(false);

   const organization =
      GlobalStateProvider?.organization?.general_info?.portal_slug;

   const [recordsPerPage, setRecordsPerPage] = useState<string | number>(10);
   const [selectedPage, setSelectedPage] = useState<number>(1);
   const [leavesBalanceData, setLeavesBalanceData] = useState<
      LeaveBalanceInterface[]
   >([]);
   const [appliedLeaves, setAppliedLeaves] = useState<
      ManageAppliedSelfLeavesInterface[]
   >([]);
   const [metaData, setMetaData] =
      useState<MetaDataInterface>(INITIAL_META_DATA);
   const [isFetchingData, setIsFetchingData] = useState<boolean>(true);
   const [loading, setLoading] = useState<boolean>(false);
   const [leaveDetailData, setLeaveDetailData] =
      useState<ManageAppliedSelfLeavesInterface>(
         INITIAL_MANAGE_APPLIED_SELF_LEAVE
      );
   const [showLeaveDetailModal, setShowLeaveDetailModal] =
      useState<boolean>(false);
   const [searchFilterArray, setsSearchFilterArray] = useState<
      SearchBarFilterOptionsInterface[]
   >(SELF_LEAVES_SEARCH_FILTER);

   const [employeesData, setEmployeesData] = useState<LeaveEmployeeData[]>([]);
   const [editLeaveData, setEditLeaveData] =
      useState<ManageAppliedSelfLeavesInterface | null>(null);

   const fetchAllAppliedLeaveWithDebounce = useDebounce(
      async ({
         page = Number(selectedPage),
         limit = Number(recordsPerPage),
         filterQuery,
      }: {
         page?: number;
         limit?: number;
         filterQuery?: string | null;
      }) => {
         const endPointArr: endpointObject[] = [
            {
               endPoint: filterQuery
                  ? `attendance/leave/fetch-all?page=${page}&limit=${limit}&${filterQuery}`
                  : `attendance/leave/fetch-all?page=${page}&limit=${limit}`,
               protected: true,
            },
            {
               endPoint: `attendance/leaves/balance/fetch?employee-id=${GlobalStateProvider?.user?.personal_info?.user_id}`,
               protected: true,
            },
         ];

         const response = await multipleFetchApi(endPointArr);
         const res = response[0];
         const leaveBalance = response[1];

         if (res?.success) {
            setAppliedLeaves(res?.data);
            setMetaData(res?.metadata);
            setRecordsPerPage(res?.metadata?.record_per_page);
         }

         if (leaveBalance?.success) {
            setLeavesBalanceData(leaveBalance?.data);

            const leaveTypeData = leaveBalance?.data?.map(
               (item: LeaveBalanceInterface) => item?.leave_code
            );

            const structuredArray = AddLeaveTypesInFilterArray(
               'Leave Type',
               leaveTypeData
            );

            setsSearchFilterArray([
               ...SELF_LEAVES_SEARCH_FILTER,
               structuredArray,
            ]);
         }
         setIsFetchingData(false);
      },
      100
   );

   const fetchAllLeavesWithDebounce = useDebounce(
      async ({
         page = Number(selectedPage),
         limit = Number(recordsPerPage),
         filterQuery,
      }: {
         page?: number;
         limit?: number;
         filterQuery?: string | null;
      }) => {
         const endPointArr: endpointObject[] = [
            {
               endPoint: filterQuery
                  ? `attendance/leave/fetch-all?page=${page}&limit=${limit}&${filterQuery}`
                  : `attendance/leave/fetch-all?page=${page}&limit=${limit}`,
               protected: true,
            },
         ];

         const response = await multipleFetchApi(endPointArr);
         const res = response[0];

         if (res?.success) {
            setAppliedLeaves(res?.data);
            setMetaData(res?.metadata);
            setRecordsPerPage(res?.metadata?.record_per_page);
         }
         setIsFetchingData(false);
      },
      100
   );

   const fetchNotifyingEmployeeWithDebounce = useDebounce(async () => {
      const endPointObjectArr: endpointObject[] = [
         {
            endPoint: 'employee/fetch/employee/all?scope=organization',
            protected: true,
         },
      ];

      const response = await multipleFetchApi(endPointObjectArr);
      const res = response[0];
      if (res?.success) {
         setEmployeesData(res?.data);
      }
   }, 100);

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
      async (data: ApplyLeaveForm, callback?: () => void) => {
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
               endPoint: `attendance/leave/apply`,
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
            fetchAllAppliedLeaveWithDebounce({
               page: selectedPage,
               limit: recordsPerPage,
               filterQuery: getFilterQueryFromUrl(queryParameter),
            });
         }
         handelNotification(res, 'center');
      },
      100
   );

   const handelApplyLeaveFilter = (filterQuery: string) => {
      setSelectedPage(1);
      setIsFetchingData(true);
      fetchAllLeavesWithDebounce({ page: 1, filterQuery });
      navigate(
         `/${organization}/leaves?tab=Self${filterQuery && `&${filterQuery}`}`
      );
   };

   const updateLeaveWithDebounce = useDebounce(
      async (data: ApplyLeaveForm, leaveId: string, callback?: () => void) => {
         if (!data?.leave_type || !leaveId) return;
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

         const endPointArr: endpointObject[] = [
            {
               endPoint: `attendance/leave/edit?id=${leaveId}`,
               protected: true,
               data: multipartFormData,
               header: {
                  'Content-Type': 'multipart/form-data',
               },
            },
         ];

         const response = await multiplePutApi(endPointArr);
         const res = response[0];
         setLoading(false);
         if (res?.success) {
            if (callback) callback();

            setShowAddLeaveModal(false);
            setEditLeaveData(null);
            fetchAllAppliedLeaveWithDebounce({
               page: selectedPage,
               limit: recordsPerPage,
               filterQuery: getFilterQueryFromUrl(queryParameter),
            });
         }
         handelNotification(res, 'center');
      },
      100
   );

   const onApply = (formData: ApplyLeaveForm, callBack: () => void) => {
      setLoading(true);
      if (editLeaveData?.id) {
         updateLeaveWithDebounce(formData, editLeaveData.id, callBack);
      } else {
         addLeaveTypeWithDebounce(formData, callBack);
      }
   };

   const handelClickOnEditLeave = (
      leaveData: ManageAppliedSelfLeavesInterface
   ) => {
      setEditLeaveData(leaveData);
      setShowAddLeaveModal(true);
   };

   const toggleViewLeaveDetails = (
      leaveData?: ManageAppliedSelfLeavesInterface
   ) => {
      if (leaveData) {
         setLeaveDetailData(leaveData);
         setShowLeaveDetailModal(true);
      } else {
         setLeaveDetailData(INITIAL_MANAGE_APPLIED_SELF_LEAVE);
         setShowLeaveDetailModal(false);
      }
   };

   const dateFormat =
      GlobalStateProvider?.organization?.organization_settings
         ?.default_dateformat;

   useEffect(() => {
      if (!showAddLaveModal) setEditLeaveData(null);
   }, [showAddLaveModal]);

   useEffect(() => {
      if (useEffectRef.current) return;
      useEffectRef.current = true;

      fetchAllAppliedLeaveWithDebounce({
         page: 1,
         limit: 10,
         filterQuery: getFilterQueryFromUrl(queryParameter),
      });

      fetchNotifyingEmployeeWithDebounce();
   }, [fetchAllAppliedLeaveWithDebounce, queryParameter]);

   return (
      <>
         <div className='flex h-full flex-col gap-4 px-6 py-5'>
            {(isFetchingData || leavesBalanceData.length > 0) && (
               <SummaryStrip label='Leave balance'>
                  {leavesBalanceData.length === 0 ? (
                     <LeaveBalanceSkeleton totalNumberOfCards={5} />
                  ) : (
                     leavesBalanceData.map((item) => (
                        <LeaveBalanceCard leaveData={item} key={item?.id} />
                     ))
                  )}
               </SummaryStrip>
            )}

            <LeaveRequestsSection
               isFetching={isFetchingData}
               rowCount={appliedLeaves.length}
               emptyMessage='Use “Add Leave” to send your first request.'
               filterColumns={searchFilterArray}
               onFilterQueryChange={handelApplyLeaveFilter}
               metaData={metaData}
               recordsPerPage={recordsPerPage}
               selectedPage={selectedPage}
               onRecordsPerPageChange={handelClickOnRecordPerPage}
               onPageChange={handelClickOnPaginationButtons}
            >
               <LeavesTable
                  leaves={appliedLeaves}
                  dateFormat={dateFormat}
                  onView={toggleViewLeaveDetails}
                  onEdit={handelClickOnEditLeave}
               />
            </LeaveRequestsSection>
         </div>

         <ApplyLeaveDrawer
            showModal={showAddLaveModal}
            setShowModal={setShowAddLeaveModal}
            leaveTypes={leavesBalanceData}
            employeesData={employeesData}
            loading={loading}
            onApply={onApply}
            editLeaveData={editLeaveData}
         />

         <ViewLeaveDetailDrawer
            leaveDetails={leaveDetailData}
            defaultDateFormate={dateFormat}
            showModal={showLeaveDetailModal}
            toggleViewLeaveDetails={toggleViewLeaveDetails}
         />
      </>
   );
}

export default ManageSelfLeave;
