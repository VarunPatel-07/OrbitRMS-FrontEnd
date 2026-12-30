import { Outlet } from 'react-router-dom';

import AuthPreview from '@/modules/auth/components/auth.preview';

import orbitLogo from '@/assets/images/orbitrms-final-logo-transperent.webp';
import orbitLogoWhite from '@/assets/images/orbitrms-white-transperent-logo.webp';

import '@/modules/auth/styles/auth.css';

/** Shared shell for every /auth page. The page itself renders in <Outlet />. */
function AuthLayout() {
   return (
      <main className='auth-layout font-inter'>
         <aside className='auth-brand'>
            <img
               src={orbitLogoWhite}
               className='h-auto w-40'
               alt='OrbitRMS'
               width={806}
               height={309}
            />

            <div>
               <p className='auth-brand__line'>
                  Manage your people, time and resources in one place.
               </p>
               <p className='mt-4 max-w-md text-base text-white/75'>
                  Attendance, leave, employee records and client inquiries,
                  together in one system.
               </p>
            </div>

            <AuthPreview />
         </aside>

         <div className='auth-content'>
            <div className='auth-panel'>
               <img
                  src={orbitLogo}
                  className='mb-8 h-auto w-36 lg:hidden'
                  alt='OrbitRMS'
                  width={1612}
                  height={616}
               />

               <Outlet />
            </div>

            <p className='text-sm text-[var(--auth-muted)]'>
               © {new Date().getFullYear()} OrbitRMS
            </p>
         </div>
      </main>
   );
}

export default AuthLayout;
