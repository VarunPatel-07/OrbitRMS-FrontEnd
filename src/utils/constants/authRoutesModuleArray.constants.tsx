import { appRouterArraysInterface } from '@/interface/Global.interface';
import CreatePassword from '@/modules/auth/pages/create-password/create-password.ui';
import ForgotPassword from '@/modules/auth/pages/forgot-password/forgot-password.ui';
import SignIn from '@/modules/auth/pages/sign-in/sign-in.ui';
import SignUp from '@/modules/auth/pages/sign-up/sign-up.ui';

export const APP_AUTH_ROUTES_MODULE_ARRAY: appRouterArraysInterface[] = [
   {
      label: 'sign-in',
      path: '/sign-in',
      module: <SignIn />,
      subModule: [],
   },
   {
      label: 'sign-up',
      path: '/sign-up',
      module: <SignUp />,
      subModule: [],
   },

   {
      label: 'forgot-password',
      path: '/forgot-password',
      module: <ForgotPassword />,
      subModule: [],
   },
   {
      label: 'create-password',
      path: '/create-password',
      module: <CreatePassword />,
      subModule: [],
   },
   {
      label: 'reset-password',
      path: '/reset-password',
      module: <CreatePassword />,
      subModule: [],
   },
];
