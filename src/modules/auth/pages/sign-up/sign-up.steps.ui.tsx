import { FaStarOfLife } from 'react-icons/fa';

import {
   SignUpFormStepOneProps,
   SignUpFormStepTwoProps,
} from '@/interface/Global.interface';
import {
   SignUpStepOneLogics,
   SignUpStepTwoLogics,
} from '@/modules/auth/pages/sign-up/sign-up.logic';

import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Loader from '@/components/common/Loader';
import SearchDrop from '@/components/common/SearchDrop';
import {
   EMPLOYEE_COUNTS_ARRAY,
   INDUSTRY_WE_SERVE_ARRAY,
} from '@/utils/constants/global.constants';
import { formateAndVerifyPhoneNumber } from '@/utils/helpers/commonHelpers';

export function SignUpStepOne(props: SignUpFormStepOneProps) {
   const { formData, loading, countryOptionsDataArray, setFormData } = props;
   const { errors, handelInputFieldChange, handleMoveToNextPage } =
      SignUpStepOneLogics(props);

   return (
      <form onSubmit={handleMoveToNextPage} className='auth-form'>
         <div className='grid grid-cols-1 gap-y-5'>
            <div className='w-full'>
               <Input
                  name='organizationName'
                  className='auth-field'
                  labelFieldName='Organization Name'
                  isRequiredField={true}
                  type='text'
                  value={formData?.organizationName}
                  onChange={(e) => handelInputFieldChange(e)}
                  disabled={loading}
                  showError={!!errors?.organizationName}
                  errorMessage={errors?.organizationName}
               />
            </div>
            <div className='w-full'>
               <Input
                  name='primaryEmail'
                  className='auth-field'
                  labelFieldName='Primary Email'
                  isRequiredField={true}
                  value={formData.primaryEmail}
                  type='email'
                  onChange={(e) => handelInputFieldChange(e)}
                  disabled={loading}
                  showError={!!errors?.primaryEmail}
                  errorMessage={errors?.primaryEmail}
               />
            </div>
            <div className='w-full'>
               <label
                  htmlFor=''
                  className='text-sm font-inter font-normal text-black/[.65] pb-2 inline-block'
               >
                  <span className='flex gap-1'>
                     <span>Portal URL</span>
                     <FaStarOfLife className='w-1.5 text-red-700' />
                  </span>
               </label>
               <div className='relative w-full flex items-stretch justify-start'>
                  <div className='flex w-fit items-center justify-center rounded-l-lg border border-[var(--auth-line)] bg-gray-50 px-3.5 text-sm text-[var(--auth-muted)]'>
                     <span className='block text-nowrap text-ellipsis overflow-hidden max-w-[180px]'>
                        {formData.defaultPortalUrlSlug}
                     </span>
                  </div>
                  <Input
                     name='portalUrl'
                     className='auth-field auth-field--joined'
                     type='text'
                     value={formData?.portalUrl?.toLocaleLowerCase()}
                     onChange={(e) => handelInputFieldChange(e)}
                     disabled={loading}
                  />
               </div>
               {!!errors?.portalUrl && formData?.portalUrl.trim() === '' && (
                  <span className='text-rose-600  text-xs  mt-1 block px-1.5 font-inter'>
                     This field is required.
                  </span>
               )}
            </div>
            <div className='w-full'>
               <Input
                  type='number'
                  name='contactNumber'
                  className='auth-field rounded-l-none'
                  labelFieldName='Contact Number'
                  isRequiredField={true}
                  value={formateAndVerifyPhoneNumber(
                     formData?.contactNumber,
                     formData?.countryInfo
                        ? JSON.parse(formData?.countryInfo as string)
                             ?.country_code
                        : 'IN'
                  )}
                  onChange={(e) => handelInputFieldChange(e)}
                  countryDropDownPosition='bottom'
                  dropDownSelectedValue={
                     formData?.countryInfo
                        ? JSON.parse(formData?.countryInfo as string)
                             ?.country_number_code
                        : '+91'
                  }
                  setDropDownSelectedValue={(value: string | number) => {
                     setFormData((prev) => ({
                        ...prev,
                        countryInfo: JSON.stringify(value),
                     }));
                  }}
                  countryOptionsData={countryOptionsDataArray}
                  disabled={loading}
                  showError={!!errors?.contactNumber}
                  errorMessage={errors?.contactNumber}
               />
            </div>
            <div className='w-full'>
               <Button
                  type='submit'
                  className='auth-submit mt-3'
                  disabled={loading}
               >
                  <span>Continue</span>
               </Button>
            </div>
         </div>
      </form>
   );
}

export function SignUpStepTwo(props: SignUpFormStepTwoProps) {
   const { formData, loading } = props;
   const {
      errors,
      handelInputFieldChange,
      handelClickOnSearchDrop,
      handelClickOnTermsAccepted,
      handelFormSubmit,
   } = SignUpStepTwoLogics(props);

   return (
      <form onSubmit={handelFormSubmit} className='auth-form'>
         <div className='grid grid-cols-1 gap-y-5'>
            <div className='w-full'>
               <Input
                  name='websiteUrl'
                  className='auth-field'
                  labelFieldName='Website URL'
                  type='text'
                  value={formData?.websiteUrl}
                  onChange={(e) => handelInputFieldChange(e)}
                  showError={!!errors?.websiteUrl}
                  errorMessage={errors?.websiteUrl}
                  disabled={loading}
               />
            </div>
            <div className='w-full'>
               <SearchDrop
                  options={INDUSTRY_WE_SERVE_ARRAY}
                  searchKey='value'
                  isRequiredField={true}
                  labelFieldName='Organization Type'
                  selectedValue={formData.industry.value}
                  onSelectValBtn={(data) =>
                     handelClickOnSearchDrop(data, 'industry')
                  }
                  position='bottom'
                  emptyDataMessage={'No Option'}
                  showError={!!errors?.industry}
                  errorMessage={errors?.industry}
                  disabled={loading}
               />
            </div>
            <div className='w-full'>
               <SearchDrop
                  options={EMPLOYEE_COUNTS_ARRAY}
                  searchKey=''
                  isRequiredField={true}
                  labelFieldName='Employee Strength'
                  selectedValue={formData.employeeCount}
                  onSelectValBtn={(data) =>
                     handelClickOnSearchDrop(data, 'employeeCount')
                  }
                  position='bottom'
                  emptyDataMessage={'No Option'}
                  showError={!!errors?.employeeCount}
                  errorMessage={errors?.employeeCount}
                  disabled={loading}
               />
            </div>
            <div className='w-full'>
               <div className='w-full flex items-center justify-start gap-3.5 relative z-[25]'>
                  <Input
                     type='checkbox'
                     name='termsAccepted'
                     value={formData.termsAccepted}
                     onClick={handelClickOnTermsAccepted}
                     checkboxLabel={
                        <div className='flex flex-col items-start justify-start gap-0.5 ml-3'>
                           <p className='font-inter font-semibold text-sm text-black'>
                              I agree to the terms and conditions
                           </p>
                           <p className='font-inter font-normal text-xs text-black'>
                              Please read the Terms and Conditions before
                              proceeding.
                           </p>
                        </div>
                     }
                  />
               </div>
               {!!errors?.termsAccepted && !formData.termsAccepted && (
                  <span className='text-rose-600  text-xs  mt-1.5 block px-1.5 font-inter'>
                     Please accept the terms and conditions.
                  </span>
               )}
            </div>
            <div className='w-full'>
               <Button
                  type='submit'
                  className='auth-submit mt-3'
                  disabled={loading}
               >
                  {loading ? (
                     <Loader loaderText='Creating account…' />
                  ) : (
                     <span>Create account</span>
                  )}
               </Button>
            </div>
         </div>
      </form>
   );
}
