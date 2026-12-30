import { NotificationContext, NotificationContextApiProps } from "@/contexts/notification/NotificationContextApi";
import { useDebounce } from "@/hooks/useDebounce";
import { loginFormDataInterface } from "@/interface/FunctionParams.interface";
import { signInApiFunction, verifyUsersLoginStatus } from "@/utils/api/api";
import { MAX_SIGN_IN_ATTEMPT } from "@/utils/constants/global.constants";
import { clearLocalSessionStorage, getDataFromLocalStorage, getDataFromSecureCookie, removeDataFromLocalStorage, storeDataInLocalStorage } from "@/utils/helpers/commonHelpers";
import { ValidateSignInForm } from "@/utils/validation/auth.validation";
import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const INITIAL_FORM_DATA: loginFormDataInterface = {
   email: '',
   password: '',
   rememberMe: false,
};

export function SignInLogics(){
    const { handelNotification } = useContext(
      NotificationContext
   ) as NotificationContextApiProps;

   const useEffectRef = useRef(false);
   const navigate = useNavigate();

   const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

   const [showGlobalLoader, setShowGlobalLoader] = useState(true as boolean);
   const [loading, setLoading] = useState<boolean>(false);
   const [formData, setFormData] =
      useState<loginFormDataInterface>(INITIAL_FORM_DATA);
   const [errors, setErrors] = useState<Record<string, string> | null>(null);

   const [countDown, setCountDown] = useState<number>();
   const [expiryTimeUTCString, setExpiryTimeUTCString] = useState<string>('');

   const handelOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData({
         ...formData,
         [e.target.name]: e.target.value,
      });
   };

   const signInApiHandlerFunction = useDebounce(async () => {
      setLoading(true);
      const res = await signInApiFunction(
         'auth/sign-in',
         formData,
         'POST',
         setLoading
      );

      if (res?.success) {
         setLoading(false);
         handelNotification(res, 'top-right');
         if (!res?.data?.organization_created) {
            navigate(
               `/onboarding?organization_id=${res?.data?.organization_id}`
            );
         } else {
            navigate(
               `/${res?.data?.organization_general_info?.portal_slug}/dashboard`
            );
         }
      } else {
         setLoading(false);
         handelNotification(res, 'top-right');
         if (res?.data?.expiry_time) {
            setExpiryTimeUTCString(res?.data?.expiry_time);
            storeDataInLocalStorage(
               res?.data?.expiry_time,
               MAX_SIGN_IN_ATTEMPT
            );
         }
      }
   }, 100);

   const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const { isValid, errors } = ValidateSignInForm({ value: formData });

      if (!isValid) {
         setErrors(errors);
         return;
      } else {
         setErrors(null);
      }
      signInApiHandlerFunction();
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
            removeDataFromLocalStorage(MAX_SIGN_IN_ATTEMPT);
            clearInterval(intervalRef.current!);
            intervalRef.current = null;
         } else {
            setCountDown(difference);
         }
      }, 1000);
   };

   useEffect(() => {
      if (useEffectRef.current) return;
      useEffectRef.current = true;
      (async () => {
         try {
            const tokenValue = getDataFromSecureCookie('authenticationToken');

            if (
               !tokenValue ||
               tokenValue === 'null' ||
               tokenValue === 'undefined'
            ) {
               return;
            }
            const response = await verifyUsersLoginStatus();
            if (!response) return;
            if (!response?.success) {
               handelNotification(response, 'top-right');
               clearLocalSessionStorage();
            } else {
               if (
                  response?.data?.organization?.organization_created &&
                  !response?.encrypted_org_id
               ) {
                  navigate(
                     `/${response?.data?.organization?.general_info?.portal_slug}/dashboard`,
                     { replace: true, state: null }
                  );
               } else {
                  navigate(
                     `/onboarding?organization_id=${response?.encrypted_org_id}`
                  );
               }
            }
         } finally {
            if (document.readyState === 'complete') {
               setShowGlobalLoader(false);
            } else {
               window.addEventListener('load', () => {
                  setShowGlobalLoader(false);
               });
            }
         }
      })();
   }, [handelNotification, navigate]);

   useEffect(() => {
      const localData = getDataFromLocalStorage(MAX_SIGN_IN_ATTEMPT);

      const data = localData || expiryTimeUTCString;

      if (data) {
         handelCountDownFunction(data);
      }
   }, [expiryTimeUTCString]);

   useEffect(() => {
      const handleBeforeUnload = (event: BeforeUnloadEvent) => {
         event.preventDefault();
         event.returnValue = '';
      };

      if (loading) window.addEventListener('beforeunload', handleBeforeUnload);

      return () => {
         window.removeEventListener('beforeunload', handleBeforeUnload);
      };
   }, [loading]);


     return {
      showGlobalLoader,
      loading,
      formData,
      errors,
      countDown,
      setFormData,
      handelOnChange,
      handleFormSubmit,
   };

} 