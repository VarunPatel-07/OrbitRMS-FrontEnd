import { useContext, useEffect, useState } from 'react';

import { LuPlus } from 'react-icons/lu';
import { useSearchParams } from 'react-router-dom';

import {
   GlobalStateContext,
   GlobalStateContextApiProps,
} from '@/contexts/globalState/GlobalStateContectApi';
import { BreadcrumbsProps } from '@/interface/ComponentProps.interface';
import { PermissionsModuleInterface } from '@/interface/UserProfile.interface';
import ManageSelfLeave from '@/modules/leaves/screens/ManageSelfLeave';
import ManageTeamAndOrgLeave from '@/modules/leaves/screens/ManageTeamAndOrgLeave';
import AccessDeniedRedirect from '@/routes/AccessDeniedRedirect';

import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import LeavesTabs from '@/components/LeavesTabs';
import PageNotFound from '@/components/PageNotFound';
import { LEAVE_MODULE_TAB_TYPE_OBJECT } from '@/utils/constants/global.constants';

// Which sub module of the "leaves" permission controls each tab
const LEAVE_TAB_PERMISSION: Record<
   keyof typeof LEAVE_MODULE_TAB_TYPE_OBJECT,
   string
> = {
   SELF: 'my_leaves',
   TEAM: 'team_leaves',
   ORGANIZATION: 'organization_leaves',
};

const PAGE_HEADER: Record<string, { title: string; description: string }> = {
   [LEAVE_MODULE_TAB_TYPE_OBJECT.SELF]: {
      title: 'My Leaves',
      description: 'Manage your leave requests',
   },
   [LEAVE_MODULE_TAB_TYPE_OBJECT.TEAM]: {
      title: 'Team Leaves',
      description: "Manage your team's leave requests",
   },
   [LEAVE_MODULE_TAB_TYPE_OBJECT.ORGANIZATION]: {
      title: 'Organization Leaves',
      description: 'Manage organization-wide leave requests',
   },
};

const canView = (module?: PermissionsModuleInterface) =>
   !!module?.is_active &&
   module.permissions.some((item) => item.label === 'view' && item.is_allowed);

function Leaves() {
   const { GlobalStateProvider } = useContext(
      GlobalStateContext
   ) as GlobalStateContextApiProps;
   const [searchParam, setSearchParams] = useSearchParams();

   const leavesModule =
      GlobalStateProvider?.roles_permissions?.permissions?.find(
         (item) => item.module_label === 'leaves'
      );

   // Only the tabs the user has the view permission for
   const visibleTabs: Record<string, string> = canView(leavesModule)
      ? Object.fromEntries(
           Object.entries(LEAVE_MODULE_TAB_TYPE_OBJECT).filter(([key]) =>
              canView(
                 leavesModule?.sub_modules?.find(
                    (item) =>
                       item.module_label ===
                       LEAVE_TAB_PERMISSION[
                          key as keyof typeof LEAVE_TAB_PERMISSION
                       ]
                 )
              )
           )
        )
      : {};

   const allowedTabs = Object.values(visibleTabs);
   const urlTab = searchParam.get('tab');

   // Fall back to the first allowed tab if the url tab is missing, invalid or not permitted
   const tabType =
      urlTab && allowedTabs.includes(urlTab) ? urlTab : allowedTabs[0];

   // Some Coman State For All The Type
   const [showAddLaveModal, setShowAddLeaveModal] = useState<boolean>(false);

   const handelClickOnAddLeave = () => {
      setShowAddLeaveModal(true);
   };

   const organization =
      GlobalStateProvider?.organization?.general_info?.portal_slug;

   const BreadcrumbsObjects: BreadcrumbsProps[] = [
      {
         name: 'dashboard',
         label: 'dashboard',
         link: `/${organization}/dashboard`,
      },

      {
         name: 'Leaves',
         label: 'leaves-manager',
         link: `/${organization}/leaves`,
      },
      ...(tabType
         ? [
              {
                 name: tabType,
                 label: `leaves-manager-${tabType?.toLocaleLowerCase()}`,
                 link: `/${organization}/leaves?tab=${tabType}`,
              },
           ]
         : []),
   ];

   const getLeaveModuleOnTabType = (type?: string) => {
      if (type === LEAVE_MODULE_TAB_TYPE_OBJECT.SELF) {
         return (
            <ManageSelfLeave
               showAddLaveModal={showAddLaveModal}
               setShowAddLeaveModal={setShowAddLeaveModal}
            />
         );
      } else if (type === LEAVE_MODULE_TAB_TYPE_OBJECT.TEAM) {
         return (
            <ManageTeamAndOrgLeave
               key='team'
               tab='team'
               showAddLaveModal={showAddLaveModal}
               setShowAddLeaveModal={setShowAddLeaveModal}
            />
         );
      } else if (type === LEAVE_MODULE_TAB_TYPE_OBJECT.ORGANIZATION) {
         return (
            <ManageTeamAndOrgLeave
               key='organization'
               tab='organization'
               showAddLaveModal={showAddLaveModal}
               setShowAddLeaveModal={setShowAddLeaveModal}
            />
         );
      } else {
         return <PageNotFound />;
      }
   };

   // Keep the url in sync with the tab that is actually shown
   useEffect(() => {
      if (tabType && urlTab !== tabType) {
         const params = new URLSearchParams(searchParam);
         params.set('tab', tabType);
         setSearchParams(params, { replace: true });
      }
   }, [tabType, urlTab, searchParam, setSearchParams]);

   if (!tabType)
      return (
         <AccessDeniedRedirect
            message="You don't have permission for Leaves."
            isAccessDenied
         />
      );

   const { title, description } = PAGE_HEADER[tabType];

   return (
      <div className='w-full h-full bg-transparent relative'>
         <Breadcrumbs BreadcrumbsNavigationFlow={BreadcrumbsObjects} />
         <div className='p-4 2xl:p-5 h-full !pt-14'>
            <div className='flex h-full flex-col overflow-hidden rounded-xl border border-black/10'>
               <div className='border-b border-black/10 bg-white px-6 py-4'>
                  <div className='flex items-center justify-between'>
                     <div>
                        <h1 className='text-2xl font-semibold text-gray-900'>
                           {title}
                        </h1>
                        <p className='mt-1 text-sm text-gray-600'>
                           {description}
                        </p>
                     </div>
                     <div className='flex flex-row items-stretch justify-end gap-10'>
                        <LeavesTabs
                           setShowAddLeaveModal={setShowAddLeaveModal}
                           RenderTabsObjects={visibleTabs}
                        />
                        <Button
                           type='button'
                           className='flex items-center gap-1.5 text-white bg-[var(--them-green-color)] py-2 px-5 rounded-lg font-inter text-base font-semibold disabled:opacity-70 disabled:cursor-not-allowed'
                           onClick={handelClickOnAddLeave}
                        >
                           <>
                              <LuPlus size={18} aria-hidden='true' />
                              Add Leave
                           </>
                        </Button>
                     </div>
                  </div>
               </div>
               {/* Module Based Of The Tab Type */}
               <div className='hide-scrollbar min-h-0 grow overflow-auto bg-[#f3f5f9]'>
                  {getLeaveModuleOnTabType(tabType)}
               </div>
            </div>
         </div>
      </div>
   );
}

export default Leaves;
