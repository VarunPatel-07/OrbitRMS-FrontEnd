import { useContext, useEffect, useRef, useState } from 'react';

import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import {
   NotificationContext,
   NotificationContextApiProps,
   NotificationFunctionParamsInterface,
} from '@/contexts/notification/NotificationContextApi';

import { useDebounce } from '@/hooks/useDebounce';

import { verifyUsersLoginStatus } from '@/utils/api/api';
import { endpointObject, multiplePostApi } from '@/utils/api/multipleAPI';

/** Shared by /auth/create-password and /auth/reset-password */
export function CreatePasswordLogics() {
   const useEffectRef = useRef(false);
   const navigate = useNavigate();
   const location = useLocation();
   const [searchParams] = useSearchParams();
   const currentPath = location.pathname.split('/auth/')[1];
   const isCreatePassword = currentPath == 'create-password';

   // getting the context
   const { handelNotification } = useContext(
      NotificationContext
   ) as NotificationContextApiProps;
   // declaring the state variable
   const [showGlobalLoader, setShowGlobalLoader] = useState(true as boolean);
   const [loading, setLoading] = useState<boolean>(false);
   const [password, setPassword] = useState<string>('');
   const [conformPassword, setConformPassword] = useState<string>('');
   const [showError, setShowError] = useState<boolean>(false);

   const passwordError =
      password.trim().length < 1
         ? 'This field is required.'
         : password.trim().length < 6
           ? 'Password must be at least 6 characters.'
           : '';
   const conformPasswordError =
      conformPassword.trim().length < 1
         ? 'This field is required.'
         : conformPassword.trim().length < 6
           ? 'Password must be at least 6 characters.'
           : password != conformPassword
             ? "The passwords don't match."
             : '';

   const createPasswordApiHandler = useDebounce(async () => {
      const userId = searchParams.get('user-id');
      const token = searchParams.get('token');
      if (!userId && !token) {
         const data = {
            success: false,
            message: 'Invalid request. Please use the correct link.',
         };
         handelNotification(data, 'top-right');
         setLoading(false);
         return;
      }
      const data = {
         password: password,
      };

      const endPointArray: Array<endpointObject> = [
         {
            endPoint: `auth/password/set-password?user-id=${userId}&token=${token}&type=${isCreatePassword ? 'create' : 'reset'}`,
            protected: false,
            data: data,
         },
      ];
      const response = await multiplePostApi(endPointArray);
      const res = response[0];
      if (res?.success) {
         setLoading(false);
         handelNotification(res, 'top-right');
         const data: NotificationFunctionParamsInterface = {
            success: true,
            message: 'Redirecting To Sign In Page',
         };
         setTimeout(() => {
            handelNotification(data, 'top-right');
         }, 500);
         setTimeout(() => {
            navigate('/auth/sign-in');
         }, 2000);
      } else {
         setLoading(false);
         handelNotification(res, 'top-right');
      }
   }, 100);

   const createResetPasswordHandler = async () => {
      if (passwordError || conformPasswordError) {
         setShowError(true);
         return;
      }
      setLoading(true);
      if (['create-password', 'reset-password'].includes(currentPath)) {
         createPasswordApiHandler();
      }
   };

   useEffect(() => {
      if (useEffectRef.current) return;
      useEffectRef.current = true;

      const userId = searchParams.get('user-id');
      const token = searchParams.get('token');

      if (!userId && !token) {
         const data = {
            message: 'Access denied.',
            success: false,
         };
         handelNotification(data, 'top-right');
         navigate('/auth/sign-in');
      }
      (async () => {
         const response = await verifyUsersLoginStatus();
         if (!response?.success) {
            setShowGlobalLoader(false);
         } else {
            setShowGlobalLoader(false);
         }
      })();
   }, []);

   return {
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
   };
}
