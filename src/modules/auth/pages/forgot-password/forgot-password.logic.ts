import { useContext, useEffect, useRef, useState } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';

import {
   NotificationContext,
   NotificationContextApiProps,
} from '@/contexts/notification/NotificationContextApi';

import { useDebounce } from '@/hooks/useDebounce';

import { verifyUsersLoginStatus } from '@/utils/api/api';
import { endpointObject, multiplePostApi } from '@/utils/api/multipleAPI';
import { PASSWORD_RESET_KEY } from '@/utils/constants/global.constants';
import {
   getDataFromLocalStorage,
   isValidEmail,
   removeDataFromLocalStorage,
   removeDataFromSecureCookie,
   storeDataInLocalStorage,
} from '@/utils/helpers/commonHelpers';

const INITIAL_MODAL_INFO = {
   success: false,
   protected: false,
   alertModalTitle: '',
   alertModelInfo: '',
};

// AlertModal renders its message as HTML, and the email can come from the URL
const escapeHtml = (value: string) =>
   value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

const getModalInfo = (success: boolean, email: string) => {
   const safeEmail = escapeHtml(email);
   const emailLink = `<a href="mailto:${safeEmail}" class="text-blue-600 font-medium underline cursor-pointer">${safeEmail}</a>`;

   return success
      ? {
           success: true,
           protected: true,
           alertModalTitle: 'Check your email',
           alertModelInfo: `We’ve sent a password reset link to ${emailLink}. If you don’t see it, check your spam folder.`,
        }
      : {
           success: false,
           protected: true,
           alertModalTitle: 'We couldn’t find your email',
           alertModelInfo: `There is no account for ${emailLink}. Check for typos or try another email.`,
        };
};

export function ForgotPasswordLogics() {
   const { handelNotification } = useContext(
      NotificationContext
   ) as NotificationContextApiProps;

   const navigate = useNavigate();
   const [queryParameter] = useSearchParams();

   const useEffectRef = useRef(false);

   const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

   const [showGlobalLoader, setShowGlobalLoader] = useState(true as boolean);
   const [loading, setLoading] = useState<boolean>(false);
   const [email, setEmail] = useState<string>('');
   const [showAlertModal, setShowAlertModal] = useState<boolean>(false);
   const [modalInfo, setModalInfo] = useState(INITIAL_MODAL_INFO);
   const [showError, setShowError] = useState<boolean>(false);
   const errorMessage =
      email.trim().length < 1
         ? 'This field is required.'
         : !isValidEmail(email)
           ? 'Please enter a valid email address.'
           : '';
   const [countDown, setCountDown] = useState<number>();
   const [expiryTimeUTCString, setExpiryTimeUTCString] = useState<string>('');
   const tryAgainFunction = () => {
      setShowAlertModal(false);
      setTimeout(() => setModalInfo(INITIAL_MODAL_INFO), 350);
      setEmail('');
   };

   const showResultModal = (success: boolean, sentTo: string) => {
      setModalInfo(getModalInfo(success, sentTo));
      setShowAlertModal(true);
   };

   const handelFormSubmitWithDebounce = useDebounce(async () => {
      const endPointArr: endpointObject[] = [
         {
            endPoint: 'auth/password-reset/request',
            protected: false,
            data: {
               email,
            },
         },
      ];
      const response = await multiplePostApi(endPointArr);
      const res = response[0];

      if (res?.success) {
         navigate(
            `/auth/forgot-password?success=true&email=${encodeURIComponent(email)}`
         );
         showResultModal(!!res?.success, email);
      } else {
         showResultModal(!!res?.success, email);
         if (res?.data?.expiry_time) {
            setExpiryTimeUTCString(res?.data?.expiry_time);
            storeDataInLocalStorage(res?.data?.expiry_time, PASSWORD_RESET_KEY);
         }
      }
      setLoading(false);
   }, 100);

   const submitForgotPasswordHandler = async () => {
      if (!isValidEmail(email.trim())) {
         setShowError(true);
         return;
      }
      setLoading(true);
      setShowError(false);
      handelFormSubmitWithDebounce();
   };

   const handelCountDownFunction = (utcString: string) => {
      if (intervalRef?.current) {
         clearInterval(intervalRef.current);
         intervalRef.current = null;
      }
      intervalRef.current = setInterval(() => {
         const expiryDate = new Date(utcString);
         const currentDate = new Date();
         const difference = expiryDate.getTime() - currentDate.getTime();
         if (difference <= 0) {
            setCountDown(0);
            removeDataFromLocalStorage(PASSWORD_RESET_KEY);
            clearInterval(intervalRef.current!);
            intervalRef.current = null;
         } else {
            setCountDown(difference);
         }
      }, 1000);
   };

   useEffect(() => {
      const filterQuery = queryParameter.get('success');
      const queryEmail = queryParameter.get('email');
      if (filterQuery && queryEmail) {
         showResultModal(true, queryEmail);
      }
      if (useEffectRef.current) return;
      useEffectRef.current = true;
      (async () => {
         const response = await verifyUsersLoginStatus();
         if (!response) return;
         if (!response?.success) {
            handelNotification(response, 'top-right');
            setShowGlobalLoader(false);
            removeDataFromSecureCookie('authenticationToken');
            removeDataFromSecureCookie('organization-info');
         } else {
            setShowGlobalLoader(false);
         }
      })();
   }, []);

   useEffect(() => {
      const localData = getDataFromLocalStorage(PASSWORD_RESET_KEY);

      const data = localData || expiryTimeUTCString;

      if (data) {
         handelCountDownFunction(data);
      }
   }, [expiryTimeUTCString]);

   return {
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
   };
}
