import { BsArrowLeft } from 'react-icons/bs';
import { Link } from 'react-router-dom';

import { CreatePasswordLogics } from '@/modules/auth/pages/create-password/create-password.logic';

import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Loader from '@/components/common/Loader';
import AppSuspenseLoader from '@/components/loaders/AppSuspenseLoader';
import { META_TITLE_DESCRIPTION } from '@/utils/constants/seo.constants';
import HelmetSeo from '@/utils/helpers/HelmetSeo';

function CreatePassword() {
   const {
      isCreatePassword,
      showGlobalLoader,
      loading,
      password,
      conformPassword,
      showError,
      passwordError,
      conformPasswordError,
      setPassword,
      setConformPassword,
      createResetPasswordHandler,
   } = CreatePasswordLogics();

   return (
      <>
         <HelmetSeo
            Title={
               isCreatePassword
                  ? META_TITLE_DESCRIPTION.CREATE_PASSWORD.title
                  : META_TITLE_DESCRIPTION.RESET_PASSWORD.title
            }
            Content={
               isCreatePassword
                  ? META_TITLE_DESCRIPTION.CREATE_PASSWORD.description
                  : META_TITLE_DESCRIPTION.RESET_PASSWORD.description
            }
         />

         <AppSuspenseLoader loading={showGlobalLoader} />
         {!showGlobalLoader && (
            <>
               <h1 className='auth-title'>
                  {isCreatePassword
                     ? 'Create your password'
                     : 'Set a new password'}
               </h1>
               <p className='auth-subtitle'>
                  {isCreatePassword
                     ? 'Choose a strong, unique password to secure your account.'
                     : 'Choose a new password that is different from your previous one.'}
               </p>

               <div className='auth-form mt-8 grid grid-cols-1 gap-y-5'>
                  <div className='w-full'>
                     <Input
                        name='password'
                        className='auth-field'
                        labelFieldName='Password'
                        value={password}
                        type='password'
                        viewPasswordBtn={true}
                        setValue={setPassword}
                        showError={showError}
                        disabled={loading}
                        errorMessage={passwordError}
                     />
                  </div>
                  <div className='w-full'>
                     <Input
                        name='conformPassword'
                        className='auth-field'
                        labelFieldName='Confirm password'
                        value={conformPassword}
                        type='password'
                        viewPasswordBtn={true}
                        setValue={setConformPassword}
                        showError={showError}
                        disabled={loading}
                        errorMessage={conformPasswordError}
                     />
                  </div>

                  <Button
                     type='button'
                     className='auth-submit mt-3'
                     disabled={loading}
                     onClick={createResetPasswordHandler}
                  >
                     {loading ? (
                        <Loader loaderText='Saving…' />
                     ) : (
                        <span>Save password</span>
                     )}
                  </Button>
               </div>

               <Link to='/auth/sign-in' className='auth-back mx-auto mt-8'>
                  <BsArrowLeft className='size-4' />
                  Back to sign in
               </Link>
            </>
         )}
      </>
   );
}

export default CreatePassword;
