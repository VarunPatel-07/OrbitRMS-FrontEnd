import { useContext, useEffect, useRef, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import {
   NotificationContext,
   NotificationContextApiProps,
} from '@/contexts/notification/NotificationContextApi';
import { signUpFormFormDataInterface } from '@/interface/FunctionParams.interface';
import {
   SignUpFormStepOneProps,
   SignUpFormStepTwoProps,
} from '@/interface/Global.interface';

import { useDebounce } from '@/hooks/useDebounce';

import { signUpApiFunction, verifyUsersLoginStatus } from '@/utils/api/api';
import { endpointObject, multiplePostApi } from '@/utils/api/multipleAPI';
import { DEFAULT_COUNTRY_INFO } from '@/utils/constants/global.constants';
import {
   clearLocalSessionStorage,
   getDataFromSecureCookie,
} from '@/utils/helpers/commonHelpers';
import {
   countryObject,
   fetchFormattedCountryData,
} from '@/utils/helpers/countryData';
import {
   ValidateStepOneOfSignUpForm,
   ValidateStepTwoOfSignUpForm,
} from '@/utils/validation/auth.validation';

const defaultPortalUrlSlug = import.meta.env.VITE_FRONT_END_PORTAL_BASE_URL;

const INITIAL_FORM_DATA: signUpFormFormDataInterface = {
   organizationName: '',
   primaryEmail: '',
   defaultPortalUrlSlug: defaultPortalUrlSlug,
   websiteUrl: '',
   contactNumber: '',
   industry: { label: '', value: '' },
   employeeCount: '',
   portalUrl: '',
   countryInfo: '',
   termsAccepted: false,
};

const INITIAL_MODAL_INFO = {
   success: false,
   protected: true,
   alertModalTitle: '',
   alertModelInfo: '',
};

/** Page: form data, current step, submit and the result modal */
export function SignUpLogics() {
   const { handelNotification } = useContext(
      NotificationContext
   ) as NotificationContextApiProps;

   const useEffectRef = useRef(false);
   const CountryDataRef = useRef(false);
   const navigate = useNavigate();

   const [showGlobalLoader, setShowGlobalLoader] = useState(true);

   const [loading, setLoading] = useState<boolean>(false);
   const [formData, setFormData] =
      useState<signUpFormFormDataInterface>(INITIAL_FORM_DATA);

   const [currentPage, setCurrentPage] = useState(1);
   const [showAlertModal, setShowAlertModal] = useState<boolean>(false);
   const [modalInfo, setModalInfo] = useState(INITIAL_MODAL_INFO);
   const [countryOptionsDataArray, setCountryOptionsDataArray] = useState<
      Array<countryObject>
   >([]);

   const [resendMailLoader, setResendMailLoader] = useState<boolean>(false);

   const handelReSendMailWithDebounce = useDebounce(async (email: string) => {
      const endPointArr: endpointObject[] = [
         {
            endPoint: 'auth/resend-verification-mail',
            protected: false,
            data: { email: email },
         },
      ];
      const response = await multiplePostApi(endPointArr);
      const res = response[0];
      setResendMailLoader(false);
      handelNotification(res, 'top-right');
   });

   const handelClickOnResendMail = () => {
      setResendMailLoader(true);
      handelReSendMailWithDebounce(formData.primaryEmail);
   };

   const handelSignUpSubmitForm = async (
      e: React.FormEvent<HTMLFormElement>
   ) => {
      e.preventDefault();
      setLoading(true);
      const response = await signUpApiFunction(
         'auth/sign-up',
         {
            ...formData,
            // The form shows +91 until the country list loads, so send the same
            countryInfo:
               formData.countryInfo || JSON.stringify(DEFAULT_COUNTRY_INFO),
         },
         'POST',
         setLoading
      );
      if (response) {
         setShowAlertModal(response?.showModal);

         setModalInfo({
            success: response?.success,
            protected: true,
            alertModalTitle: response?.title,
            alertModelInfo: response?.message,
         });
      } else {
         handelNotification(
            {
               success: false,
               message: 'We couldn’t create your account. Please try again.',
            },
            'top-right'
         );
      }
   };

   const handelBackPage = () => {
      setCurrentPage(1);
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
            if (!response?.success) {
               clearLocalSessionStorage();
            } else {
               navigate(
                  `/${response?.data?.organization?.general_info?.portal_slug}/config/project-status`
               );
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
   }, []);

   useEffect(() => {
      const loadCountryData = async () => {
         if (CountryDataRef.current) return;
         CountryDataRef.current = true;
         if (countryOptionsDataArray.length === 0) {
            const response = await fetchFormattedCountryData();
            if (response?.success) {
               setCountryOptionsDataArray(response?.countryOptionsData);

               setFormData((prev) => ({
                  ...prev,
                  countryInfo: JSON.stringify(response.filteredCountry),
               }));
            }
         }
      };
      loadCountryData();
   }, []);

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
   };
}

/** Step 1: organization details */
export function SignUpStepOneLogics({
   formData,
   setFormData,
   setCurrentPage,
}: SignUpFormStepOneProps) {
   const [errors, setErrors] = useState<Record<string, string> | null>(null);

   const handelInputFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
   };

   const handleMoveToNextPage = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const { isValid, errors } = ValidateStepOneOfSignUpForm({
         value: formData,
      });

      if (!isValid) {
         setErrors(errors);
         return;
      } else {
         setErrors(null);
      }

      setCurrentPage(2);
   };

   useEffect(() => {
      setFormData((prev) => ({
         ...prev,
         portalUrl: formData.organizationName
            ?.toLocaleLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-'),
      }));
   }, [formData.organizationName]);

   return { errors, handelInputFieldChange, handleMoveToNextPage };
}

/** Step 2: about the organization */
export function SignUpStepTwoLogics({
   formData,
   setFormData,
   handelSignUpSubmitForm,
}: SignUpFormStepTwoProps) {
   const [errors, setErrors] = useState<Record<string, string> | null>(null);

   const handelInputFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
   };

   const handelClickOnSearchDrop = (
      data: string | object,
      key: 'industry' | 'employeeCount'
   ) => {
      setFormData((prevData) => ({
         ...prevData,
         [key]: data,
      }));
   };

   const handelClickOnTermsAccepted = () => {
      setFormData((prevData) => ({
         ...prevData,
         termsAccepted: !prevData.termsAccepted,
      }));
   };

   const handelFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const { isValid, errors } = await ValidateStepTwoOfSignUpForm({
         value: formData,
      });

      if (!isValid) {
         setErrors(errors);
         return;
      } else {
         setErrors(null);
      }

      handelSignUpSubmitForm(e);
   };

   return {
      errors,
      handelInputFieldChange,
      handelClickOnSearchDrop,
      handelClickOnTermsAccepted,
      handelFormSubmit,
   };
}
