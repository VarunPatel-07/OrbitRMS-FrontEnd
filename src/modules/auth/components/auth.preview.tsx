import { BsPersonFillCheck } from 'react-icons/bs';
import { FaCalendarAlt, FaHashtag, FaUser } from 'react-icons/fa';
import { MdAssignment, MdSpaceDashboard } from 'react-icons/md';

import { classNames } from '@/utils/helpers/commonHelpers';

// Same icons and order as the app sidebar (SidebarMenuItems.tsx)
const NAV_ICONS = [
   { id: 'dashboard', icon: MdSpaceDashboard },
   { id: 'attendance', icon: BsPersonFillCheck },
   { id: 'leaves', icon: FaCalendarAlt },
   { id: 'employees', icon: FaUser },
   { id: 'client_inquiry', icon: MdAssignment },
   { id: 'social_media', icon: FaHashtag },
];

const TOTALS = [
   { label: 'Gross', value: '9h 08m' },
   { label: 'Break', value: '0h 45m' },
   { label: 'Effective', value: '8h 23m' },
];

// Sample data. breakAt and breakWidth are percentages of the session.
const SESSIONS = [
   {
      date: 'Fri, 18',
      start: '09:02 AM',
      end: '06:10 PM',
      hours: '8h 23m',
      breakAt: 43,
      breakWidth: 8,
   },
   {
      date: 'Thu, 17',
      start: '09:10 AM',
      end: '06:05 PM',
      hours: '8h 15m',
      breakAt: 46,
      breakWidth: 7,
   },
   {
      date: 'Wed, 16',
      start: '08:58 AM',
      end: '05:52 PM',
      hours: '8h 04m',
      breakAt: 40,
      breakWidth: 9,
   },
   {
      date: 'Tue, 15',
      start: '09:05 AM',
      end: '06:20 PM',
      hours: '8h 15m',
      breakAt: 42,
      breakWidth: 11,
   },
   {
      date: 'Mon, 14',
      start: '09:00 AM',
      end: '05:48 PM',
      hours: '8h 13m',
      breakAt: 48,
      breakWidth: 7,
   },
   {
      date: 'Fri, 11',
      start: '09:12 AM',
      end: '06:02 PM',
      hours: '8h 05m',
      breakAt: 41,
      breakWidth: 8,
   },
   {
      date: 'Thu, 10',
      start: '09:04 AM',
      end: '05:58 PM',
      hours: '8h 12m',
      breakAt: 44,
      breakWidth: 8,
   },
   {
      date: 'Wed, 09',
      start: '09:01 AM',
      end: '05:55 PM',
      hours: '8h 16m',
      breakAt: 45,
      breakWidth: 7,
   },
   {
      date: 'Tue, 08',
      start: '08:55 AM',
      end: '05:50 PM',
      hours: '8h 05m',
      breakAt: 43,
      breakWidth: 9,
   },
   {
      date: 'Mon, 07',
      start: '09:06 AM',
      end: '06:01 PM',
      hours: '8h 10m',
      breakAt: 45,
      breakWidth: 8,
   },
   {
      date: 'Fri, 04',
      start: '09:03 AM',
      end: '05:53 PM',
      hours: '8h 05m',
      breakAt: 42,
      breakWidth: 8,
   },
   {
      date: 'Thu, 03',
      start: '09:00 AM',
      end: '06:00 PM',
      hours: '8h 15m',
      breakAt: 44,
      breakWidth: 8,
   },
];

/** Static picture of the Attendance screen. Decorative, so hidden from screen readers. */
function AuthPreview() {
   return (
      <div className='auth-preview' aria-hidden='true'>
         <div className='auth-preview__nav'>
            {NAV_ICONS.map(({ id, icon: Icon }) => (
               <span
                  key={id}
                  className={classNames(
                     'flex size-9 items-center justify-center rounded-lg',
                     {
                        'bg-[var(--them-green-color)] text-white':
                           id === 'attendance',
                        'text-gray-400': id !== 'attendance',
                     }
                  )}
               >
                  <Icon className='size-[1.125rem]' />
               </span>
            ))}
         </div>

         <div className='min-w-0 flex-1 p-5'>
            <p className='text-base font-semibold'>Attendance</p>

            <div className='mt-4 grid grid-cols-3 gap-3'>
               {TOTALS.map(({ label, value }) => (
                  <div
                     key={label}
                     className='rounded-lg border border-gray-200 px-3.5 py-3'
                  >
                     <p className='truncate text-xs text-gray-500'>{label}</p>
                     <p className='mt-1.5 text-lg font-semibold tabular-nums'>
                        {value}
                     </p>
                  </div>
               ))}
            </div>

            <div className='mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200'>
               {SESSIONS.map((session) => (
                  <div
                     key={session.date}
                     className='flex items-center gap-4 px-3.5 py-3.5 text-xs tabular-nums'
                  >
                     <span className='w-14 shrink-0 whitespace-nowrap font-semibold'>
                        {session.date}
                     </span>
                     <span className='shrink-0 text-gray-500'>
                        {session.start}
                     </span>
                     <span className='relative h-1 min-w-0 flex-1 rounded-full bg-[var(--them-light-green-color)]'>
                        <span
                           className='absolute inset-y-0 rounded-full bg-amber-400'
                           style={{
                              left: `${session.breakAt}%`,
                              width: `${session.breakWidth}%`,
                           }}
                        />
                     </span>
                     <span className='shrink-0 text-gray-500'>
                        {session.end}
                     </span>
                     <span className='w-12 shrink-0 text-right font-semibold'>
                        {session.hours}
                     </span>
                  </div>
               ))}
            </div>
         </div>
      </div>
   );
}

export default AuthPreview;
