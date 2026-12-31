export interface OrganizationSettingsSidebarListInterface {
   /** Must match the backend permission module_label */
   id: 'general_info' | 'holiday' | 'leave_types' | 'location_config';
   name: string;
   label: string;
   link: string;
   showToolTip: boolean;
   ToolTipValue: string;
}

export const OrganizationSettingsSidebarList = (
   organization: string
): OrganizationSettingsSidebarListInterface[] => [
   {
      id: 'general_info',
      name: 'General Info',
      label: 'api-manager-general-info-tooltip',
      link: `/${organization}/organization-settings/general-info`,
      showToolTip: false,
      ToolTipValue: 'General Info',
   },
   {
      id: 'holiday',
      name: 'Holiday',
      label: 'holiday-info-tooltip',
      link: `/${organization}/organization-settings/holiday`,
      showToolTip: false,
      ToolTipValue: 'Holiday',
   },
   {
      id: 'leave_types',
      name: 'Leaves Manager',
      label: 'leaves-manager-tooltip',
      link: `/${organization}/organization-settings/leaves-manager`,
      showToolTip: false,
      ToolTipValue: 'Leaves Manager',
   },
   {
      id: 'location_config',
      name: 'Org Location Config',
      label: 'org-location-config',
      link: `/${organization}/organization-settings/org-location-config`,
      showToolTip: false,
      ToolTipValue: 'Org Location Config',
   },
];
