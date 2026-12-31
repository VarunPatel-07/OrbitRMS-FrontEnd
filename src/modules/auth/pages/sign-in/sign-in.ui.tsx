import { Link } from 'react-router-dom';

import { SignInLogics } from '@/modules/auth/pages/sign-in/sign-in.logic';

import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Loader from '@/components/common/Loader';
import AppSuspenseLoader from '@/components/loaders/AppSuspenseLoader';
import { META_TITLE_DESCRIPTION } from '@/utils/constants/seo.constants';
import {
   classNames,
   MaxLimitCountDownTimeFormatter,
} from '@/utils/helpers/commonHelpers';
import HelmetSeo from '@/utils/helpers/HelmetSeo';

function SignIn() {
   const {
      showGlobalLoader,
      loading,
      formData,
      errors,
      countDown,
      setFormData,
      handelOnChange,
      handleFormSubmit,
   } = SignInLogics();

   return (
      <>
         <HelmetSeo
            Title={META_TITLE_DESCRIPTION.SIGN_IN.title}
            Content={META_TITLE_DESCRIPTION.SIGN_IN.description}
         />

         <AppSuspenseLoader loading={showGlobalLoader} />

         <h1 className='auth-title'>Sign in</h1>
         <p className='auth-subtitle'>
            Use your work email to access your account.
         </p>

         <form
            className='auth-form mt-8'
            onSubmit={handleFormSubmit}
            noValidate
         >
            <div>
               <Input
                  name='email'
                  className='auth-field'
                  labelFieldName='Email'
                  type='email'
                  placeHolder='you@company.com'
                  value={formData.email}
                  onChange={handelOnChange}
                  showError={!!errors?.email}
                  errorMessage={errors?.email}
                  disabled={loading}
               />
            </div>

            <div className='mt-5'>
               <Input
                  name='password'
                  className='auth-field'
                  labelFieldName='Password'
                  type='password'
                  viewPasswordBtn={true}
                  value={formData.password}
                  onChange={handelOnChange}
                  showError={!!errors?.password}
                  errorMessage={errors?.password}
                  disabled={loading}
               />
            </div>

            <div className='mt-4 flex items-center justify-between gap-4'>
               <Input
                  type='checkbox'
                  name='rememberMe'
                  value={formData.rememberMe}
                  onClick={() =>
                     setFormData({
                        ...formData,
                        rememberMe: !formData.rememberMe,
                     })
                  }
                  disabled={loading}
                  checkboxLabel={
                     <span className='ml-2 text-sm text-[var(--auth-ink)]'>
                        Remember me
                     </span>
                  }
               />

               <Link
                  to={loading ? '#' : '/auth/forgot-password'}
                  className={classNames('auth-link text-sm', {
                     'cursor-not-allowed opacity-50': loading,
                  })}
                  aria-disabled={loading}
               >
                  Forgot password?
               </Link>
            </div>

            <Button
               type='submit'
               className='auth-submit mt-8'
               disabled={loading || !!countDown}
            >
               {loading ? (
                  <Loader loaderText='Signing in…' />
               ) : countDown ? (
                  <span className='tabular-nums'>
                     Try again in {MaxLimitCountDownTimeFormatter(countDown)}
                  </span>
               ) : (
                  <span>Sign in</span>
               )}
            </Button>

            {countDown ? (
               <p
                  className='mt-3 text-center text-sm text-red-700'
                  role='status'
               >
                  Too many sign-in attempts. Please wait a moment.
               </p>
            ) : null}
         </form>

         <p className='mt-8 text-center text-sm text-[var(--auth-muted)]'>
            Don’t have an account?{' '}
            <Link to='/auth/sign-up' className='auth-link'>
               Sign up
            </Link>
         </p>
      </>
   );
}

export default SignIn;
