import { BsArrowLeft } from 'react-icons/bs';
import { IoMdRefresh } from 'react-icons/io';
import { Link } from 'react-router-dom';

import { ForgotPasswordLogics } from '@/modules/auth/pages/forgot-password/forgot-password.logic';

import AlertModal from '@/components/common/AlertModal';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Loader from '@/components/common/Loader';
import AppSuspenseLoader from '@/components/loaders/AppSuspenseLoader';
import { META_TITLE_DESCRIPTION } from '@/utils/constants/seo.constants';
import { MaxLimitCountDownTimeFormatter } from '@/utils/helpers/commonHelpers';
import HelmetSeo from '@/utils/helpers/HelmetSeo';

const PRIMARY_MODAL_BUTTON =
   'text-white bg-[var(--them-green-color)] py-2 rounded-lg font-inter text-sm font-medium';
const SECONDARY_MODAL_BUTTON =
   'font-medium font-inter cursor-pointer text-sm text-black/[0.65]';

const SUCCESS_MODAL_BUTTONS = [
   {
      buttonTitle: 'Contact Support',
      showButton: true,
      classNames: PRIMARY_MODAL_BUTTON,
   },
   {
      buttonTitle: 'Back To Sign In',
      showButton: true,
      link: '/auth/sign-in',
      classNames: SECONDARY_MODAL_BUTTON,
      icon: <BsArrowLeft className='w-5 h-5' />,
   },
];

function ForgotPassword() {
   const {
      showGlobalLoader,
      loading,
      email,
      showError,
      errorMessage,
      countDown,
      modalInfo,
      showAlertModal,
      setEmail,
      setShowAlertModal,
      tryAgainFunction,
      submitForgotPasswordHandler,
   } = ForgotPasswordLogics();

   const errorModalButtons = [
      {
         buttonTitle: 'Contact Support',
         showButton: true,
         link: 'support',
         classNames: PRIMARY_MODAL_BUTTON,
      },
      {
         buttonTitle: 'Try a Different Email',
         showButton: true,
         classNames: SECONDARY_MODAL_BUTTON,
         icon: <IoMdRefresh className='w-5 h-5' />,
         onclickFunction: tryAgainFunction,
      },
   ];

   return (
      <>
         <HelmetSeo
            Title={META_TITLE_DESCRIPTION.FORGOT_PASSWORD.title}
            Content={META_TITLE_DESCRIPTION.FORGOT_PASSWORD.description}
         />

         <AppSuspenseLoader loading={showGlobalLoader} />
         {!showGlobalLoader && (
            <>
               <h1 className='auth-title'>Forgot your password?</h1>
               <p className='auth-subtitle'>
                  Enter your email and we’ll send you a reset link.
               </p>

               <div className='auth-form mt-8'>
                  <Input
                     name='organizationEmail'
                     className='auth-field'
                     labelFieldName='Organization email'
                     placeHolder='you@company.com'
                     value={email}
                     type='email'
                     setValue={setEmail}
                     showError={showError}
                     errorMessage={errorMessage}
                     disabled={loading || !!countDown}
                  />

                  <Button
                     type='button'
                     className='auth-submit mt-8'
                     disabled={loading || !!countDown}
                     onClick={submitForgotPasswordHandler}
                  >
                     {loading ? (
                        <Loader loaderText='Sending…' />
                     ) : countDown ? (
                        <span className='tabular-nums'>
                           Try again in{' '}
                           {MaxLimitCountDownTimeFormatter(countDown)}
                        </span>
                     ) : (
                        <span>Send reset link</span>
                     )}
                  </Button>
               </div>

               <Link to='/auth/sign-in' className='auth-back mx-auto mt-8'>
                  <BsArrowLeft className='size-4' />
                  Back to sign in
               </Link>
            </>
         )}

         <AlertModal
            ModalInfo={{
               ...modalInfo,
               optionsButtonArray: modalInfo.success
                  ? SUCCESS_MODAL_BUTTONS
                  : errorModalButtons,
            }}
            showAlertModal={showAlertModal}
            setShowAlertModal={setShowAlertModal}
         />
      </>
   );
}

export default ForgotPassword;
