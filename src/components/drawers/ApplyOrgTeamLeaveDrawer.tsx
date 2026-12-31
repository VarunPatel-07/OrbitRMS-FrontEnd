import React, { useState } from 'react';

import { IoClose } from 'react-icons/io5';

import { SelectedFileArrayObjInterface } from '@/interface/Global.interface';
import { LeaveEmployeeData } from '@/interface/LeavesModule.interface';
import {
  ApplyTeamOrgLeaveForm,
  ApplyTeamOrgLeaveModalProps,
  LeaveBalanceInterface,
} from '@/interface/OrganizationSettings.interface';
import LeaveBalancePanel from '@/modules/leaves/components/LeaveBalancePanel';
import LeaveDateFields from '@/modules/leaves/components/LeaveDateFields';
import LeaveTypeField from '@/modules/leaves/components/LeaveTypeField';
import { formatDays } from '@/modules/leaves/leaves.utils';

import { useDebounce } from '@/hooks/useDebounce';

import Button from '@/components/common/Button';
import MultipleDragAndDropFileUploader from '@/components/common/dragDropUploader/MultipleFileUploader/MultipleDragDropFileUploader';
import Loader from '@/components/common/Loader';
import SearchDrop from '@/components/common/SearchDrop';
import TextArea from '@/components/common/TextArea';
import { endpointObject, multipleFetchApi } from '@/utils/api/multipleAPI';
import { CalculateNumberOfDays } from '@/utils/helpers/commonHelpers';
import { LeaveFormValidation } from '@/utils/validation/leaves.validation';

import CommonDrawerContainer from '../common/CommonDrawerContainer';
import MultiSelectSearchDrop from '../common/MultiSelectSearchDrop';

const initialForm: ApplyTeamOrgLeaveForm = {
  selectedEmployee: null,
  leave_type: null,
  start_date: null,
  start_half: 'first_half',
  end_date: null,
  end_half: 'second_half',
  current_date: new Date().toISOString(),
  description: '',
  documents: [],
  reporting_to_employee: [],
};

function ApplyOrgTeamLeaveDrawer({
  title,
  showModal,
  loading,
  employeesData,
  setShowModal,
  onApply,
}: ApplyTeamOrgLeaveModalProps) {
  const [formData, setFormData] = useState<ApplyTeamOrgLeaveForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string> | null>(null);
  const [leavesBalanceArray, setLeavesBalanceArray] = useState<
    LeaveBalanceInterface[]
  >([]);
  const [loadingLeaveBalance, setLoadingLeaveBalance] =
    useState<boolean>(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRangeChange = (
    date: Date | null,
    name: 'start_date' | 'end_date'
  ) => {
    setFormData((prev) => ({
      ...prev,
      [name]: date,
    }));
  };

  const handelClickOnStartEndHalf = (
    name: 'start_half' | 'end_half',
    type: 'first_half' | 'second_half'
  ) => {
    setFormData((prev) => ({ ...prev, [name]: type }));
  };

  const handleSave = () => {
    const { isValid, errors } = LeaveFormValidation({ values: formData });

    if (!isValid) {
      setErrors(errors);
      return;
    } else {
      setErrors(null);
    }

    onApply(formData, () => setFormData(initialForm));
  };

  const handleClose = () => {
    setShowModal(false);
    setErrors(null);
    setFormData(initialForm);
    setLeavesBalanceArray([]);
  };

  const handelUploadImage = (data: SelectedFileArrayObjInterface[]) => {
    setFormData((perv) => ({ ...perv, documents: data }));
  };

  const handleSelectValButton = (data: string | object, index?: number) => {
    if (index !== undefined && index >= 0) {
      setFormData((prev) => ({
        ...prev,
        reporting_to_employee: prev.reporting_to_employee.filter(
          (_, i) => i !== index
        ),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        reporting_to_employee: [
          ...prev.reporting_to_employee,
          data as LeaveEmployeeData,
        ],
      }));
    }
  };

  const renderEmployeeProfile = (data: LeaveEmployeeData) => {
    return (
      <div className='flex items-start'>
        <span className='font-inter text-sm text-black font-normal capitalize'>
          {data?.full_name}{' '}
          <span className='text-xs text-blue-600'>({data?.employee_code})</span>
        </span>
      </div>
    );
  };

  const fetchEmployeeLeavesBalance = useDebounce(async (employee_id) => {
    const endpointObj: endpointObject[] = [
      {
        endPoint: `attendance/leaves/balance/fetch?employee-id=${employee_id}`,
        protected: true,
      },
    ];

    const response = await multipleFetchApi(endpointObj);
    const res = response[0];
    if (res?.success) {
      setLeavesBalanceArray(res?.data);
    }
    setLoadingLeaveBalance(false);
  }, 100);

  const handelSelectEmployee = (val: string | object) => {
    if (typeof val === 'object') {
      setLoadingLeaveBalance(true);
      const value = val as LeaveEmployeeData;
      fetchEmployeeLeavesBalance(value?.id);
      setFormData((perv) => ({
        ...perv,
        selectedEmployee: value,
        // The balance belongs to the employee, so the type must be picked again
        leave_type: null,
      }));
    }
  };

  const totalDays = CalculateNumberOfDays({
    startDate: formData.start_date,
    startHalf: formData.start_half,
    endDate: formData.end_date,
    endHalf: formData.end_half,
  });
  // Dates can be picked before the leave type, so check them against its balance
  const exceedsBalance =
    !!formData.leave_type &&
    formData.leave_type.available_leaves > 0 &&
    totalDays > formData.leave_type.available_leaves;

  const hasWrongOrder =
    !!formData.start_date && !!formData.end_date && totalDays <= 0;

  const getLeaveTypeError = () => {
    if (exceedsBalance)
      return `These dates need ${formatDays(totalDays)}, but this employee has only ${formData.leave_type?.available_leaves} left. Change the dates or the leave type.`;
    if (formData.leave_type?.available_leaves === 0)
      return `No ${formData.leave_type.leave_name} left. Choose another leave type.`;
    return formData.leave_type ? undefined : errors?.leave_type;
  };
  const leaveTypeError = getLeaveTypeError();

  return (
    <CommonDrawerContainer
      show={showModal}
      onClose={handleClose}
      closeOnOutsideClick
      direction='RIGHT'
      className='h-full flex flex-col relative'
      maxWidth='820px'
      minWidth='500px'
    >
      <div className='flex justify-between items-center px-8 py-5 border-b border-gray-200'>
        <div>
          <h2 className='text-xl font-bold tracking-tight text-gray-900'>
            {title}
          </h2>
        </div>

        <Button
          type='button'
          onClick={handleClose}
          className='p-1.5 rounded-md text-lg text-[#15233b] border border-[#c8d0de] bg-white hover:bg-[#f3f5f9] transition-colors'
        >
          <IoClose />
        </Button>
      </div>
      <div className='flex min-h-0 flex-1'>
        <div className='min-w-0 flex-1 overflow-y-auto px-8 py-6 space-y-6 hide-scrollbar [&_label]:font-medium [&_label]:!text-[#15233b]'>
          <div className='w-full'>
            <SearchDrop
              emptyDataMessage=''
              position='bottom'
              searchKey='full_name'
              labelFieldName='Select Employee'
              placeHolderName='Select Employee'
              options={employeesData}
              selectedValue={
                formData.selectedEmployee ? formData.selectedEmployee : ''
              }
              onSelectValBtn={(val) => handelSelectEmployee(val)}
              isRequiredField
              CustomElement={({ data }) => renderEmployeeProfile(data)}
              loading={loading}
            />
          </div>
          <LeaveDateFields
            values={formData}
            totalDays={totalDays}
            hasError={!!(errors?.start_date || errors?.end_date)}
            disabled={loading}
            onDateChange={handleRangeChange}
            onHalfChange={handelClickOnStartEndHalf}
          />

          <LeaveTypeField
            leaveTypes={leavesBalanceArray}
            selected={formData.leave_type}
            onSelect={(leave_type) =>
              setFormData((prev) => ({ ...prev, leave_type }))
            }
            placeholder={
              formData.selectedEmployee ? undefined : 'Select an employee first'
            }
            disabled={
              loading || loadingLeaveBalance || !formData.selectedEmployee
            }
            errorMessage={leaveTypeError}
          />

          {/* Description */}
          <TextArea
            name='description'
            rows={3}
            isRequiredField
            labelFieldName='Reason'
            value={formData.description}
            onChange={handleChange}
            disabled={loading}
            showError={!!errors?.description}
            errorMessage={errors?.description}
          />

          {/* Attachment */}
          <div>
            <p className='text-sm font-medium text-[#15233b] pb-2 inline-block'>
              Supporting documents (optional)
            </p>
            <div className='transition-colors duration-150'>
              <MultipleDragAndDropFileUploader
                name='general_info.organization_profile_picture'
                type='file'
                RequiredFileTypeArray={[
                  'application/pdf',
                  'application/msword',
                  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                ]}
                showDropFileScreenInFullScreen={true}
                cropShape='rect'
                maxCropHeight={350}
                maxCropWidth={350}
                handelUploadImage={handelUploadImage}
                maxSize={100 * 1024 * 1024}
                enableCropping={false}
                disabled={loading}
              />
            </div>
            <p className='text-[11px] text-gray-600 mt-1.5'>
              Accepted: PDF, DOC, DOCX — Max 100MB
            </p>
          </div>

          {/* Select Notify To Employee */}
          <div className='w-full'>
            <MultiSelectSearchDrop
              emptyDataMessage='No Reporting Manager Found'
              position='top'
              searchKey='full_name'
              options={employeesData}
              labelFieldName='Notify To'
              selectedValue={formData.reporting_to_employee}
              onSelectValBtn={handleSelectValButton}
              disabled={loading}
              CustomElement={({ data }) => renderEmployeeProfile(data)}
            />
          </div>
        </div>

        <LeaveBalancePanel
          leaveTypes={leavesBalanceArray}
          selected={formData.leave_type}
          isLoading={loadingLeaveBalance}
          emptyMessage={
            formData.selectedEmployee
              ? 'No leave balance found for this employee.'
              : 'Select an employee to see their leave balance.'
          }
        />
      </div>

      <div className='px-8 py-4 border-t border-gray-200 bg-white flex justify-end gap-3'>
        <Button
          type='button'
          onClick={handleClose}
          disabled={loading}
          className='min-w-[130px] px-5 border border-[#c8d0de] bg-white text-[#15233b] hover:bg-[#f3f5f9] rounded-md py-2.5 text-sm font-semibold transition-colors duration-150'
        >
          Cancel
        </Button>
        <Button
          type='button'
          onClick={handleSave}
          disabled={
            exceedsBalance ||
            hasWrongOrder ||
            formData?.leave_type?.available_leaves === 0 ||
            !formData.leave_type?.leave_code ||
            loading
          }
          className='min-w-[150px] px-5 rounded-md py-2.5 text-sm font-semibold text-white transition-opacity duration-150 disabled:opacity-50 disabled:cursor-not-allowed'
          style={{
            background:
              loading || !!errors ? '#9ca3af' : 'var(--them-green-color)',
          }}
        >
          {loading ? <Loader loaderText='Applying...' /> : 'Apply Leave'}
        </Button>
      </div>
    </CommonDrawerContainer>
  );
}

export default ApplyOrgTeamLeaveDrawer;
