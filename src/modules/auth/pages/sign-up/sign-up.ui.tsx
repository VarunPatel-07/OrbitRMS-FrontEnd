import { BiSupport } from 'react-icons/bi';
import { BsArrowLeft } from 'react-icons/bs';
import { GrPowerReset } from 'react-icons/gr';
import { HiOutlineArrowLeft } from 'react-icons/hi2';
import { Link } from 'react-router-dom';

import { SignUpLogics } from '@/modules/auth/pages/sign-up/sign-up.logic';
import {
   SignUpStepOne,
   SignUpStepTwo,
} from '@/modules/auth/pages/sign-up/sign-up.steps.ui';

import AlertModal from '@/components/common/AlertModal';
import AppSuspenseLoader from '@/components/loaders/AppSuspenseLoader';
import { META_TITLE_DESCRIPTION } from '@/utils/constants/seo.constants';
import HelmetSeo from '@/utils/helpers/HelmetSeo';

const PRIMARY_MODAL_BUTTON =
   'bg-[var(--them-green-color)] text-white text-base w-fit px-16 py-2 font-semibold rounded-lg mx-auto';

const BACK_TO_SIGN_IN_BUTTON = {
   buttonTitle: 'Back To Sign In',
   showButton: true,
   classNames:
      'text-black text-base w-fit px-16 py-2 font-medium rounded-lg mx-auto',
   icon: <HiOutlineArrowLeft className='text-lg' />,
   link: '/auth/sign-in',
   onclickFunction: () => {},
};

const ERROR_MODAL_BUTTONS = [
   {
      buttonTitle: 'Contact Support',
      showButton: true,
      classNames: PRIMARY_MODAL_BUTTON,
      icon: <BiSupport className='text-lg' />,
      onclickFunction: () => {},
   },
   BACK_TO_SIGN_IN_BUTTON,
];

function SignUp() {
   const {
      showGlobalLoader,
      loading,
      formData,
      currentPage,
      countryOptionsDataArray,
      modalInfo,
      showAlertModal,
      resendMailLoader,
      setFormData,
      setCurrentPage,
      setShowAlertModal,
      handelBackPage,
      handelSignUpSubmitForm,
      handelClickOnResendMail,
   } = SignUpLogics();

   const successModalButtons = [
      {
         buttonTitle: 'Resend Mail',
         showButton: true,
         classNames: PRIMARY_MODAL_BUTTON,
         icon: <GrPowerReset />,
         onclickFunction: handelClickOnResendMail,
      },
      BACK_TO_SIGN_IN_BUTTON,
   ];

   return (
      <>
         <HelmetSeo
            Title={META_TITLE_DESCRIPTION.SIGN_UP.title}
            Content={META_TITLE_DESCRIPTION.SIGN_UP.description}
         />

         <AppSuspenseLoader loading={showGlobalLoader} />
         {currentPage == 2 && (
            <button
               type='button'
               className='auth-back mb-6'
               onClick={handelBackPage}
            >
               <BsArrowLeft className='size-4' />
               Back
            </button>
         )}

         <h1 className='auth-title'>Create your account</h1>
         <p className='auth-subtitle'>
            Step {currentPage} of 2:{' '}
            {currentPage == 1
               ? 'organization details'
               : 'about your organization'}
         </p>

         <div className='mt-8'>
            {currentPage == 1 ? (
               <SignUpStepOne
                  loading={loading}
                  formData={formData}
                  countryOptionsDataArray={countryOptionsDataArray}
                  setFormData={setFormData}
                  setCurrentPage={setCurrentPage}
               />
            ) : (
               <SignUpStepTwo
                  loading={loading}
                  formData={formData}
                  setFormData={setFormData}
                  handelSignUpSubmitForm={handelSignUpSubmitForm}
               />
            )}
         </div>

         <p className='mt-8 text-center text-sm text-[var(--auth-muted)]'>
            Already have an account?{' '}
            <Link to='/auth/sign-in' className='auth-link'>
               Sign in
            </Link>
         </p>

         <AlertModal
            ModalInfo={{
               ...modalInfo,
               optionsButtonArray: modalInfo.success
                  ? successModalButtons
                  : ERROR_MODAL_BUTTONS,
            }}
            showAlertModal={showAlertModal}
            setShowAlertModal={setShowAlertModal}
            loader={resendMailLoader}
         />
      </>
   );
}

export default SignUp;
