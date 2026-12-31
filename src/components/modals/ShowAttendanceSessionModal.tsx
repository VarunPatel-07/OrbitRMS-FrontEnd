import { ShowAttendanceSessionModalInterface } from '@/interface/ComponentProps.interface';
import {
   getDayTotals,
   getSessionTotals,
   isSessionOngoing,
   parseDayDate,
} from '@/modules/Attendance/attendance.utils';

import {
   calculateEffectiveBreakHours,
   formatDurationString,
   formatHoursToHM,
   renderFormateTime,
} from '@/utils/helpers/commonHelpers';

import DialogModalContainer from '../common/DialogModalContainer';

function ShowAttendanceSessionModal({
   day,
   handleCancel,
}: ShowAttendanceSessionModalInterface) {
   if (!day) return null;

   const totals = getDayTotals(day);

   return (
      <DialogModalContainer
         show={!!day}
         onClose={handleCancel}
         className='bg-white w-full'
         maxWidth='512px'
         loading={false}
         modalTitle={parseDayDate(day.date).toLocaleDateString(undefined, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
         })}
      >
         <div className='max-h-[80vh] w-full overflow-y-auto bg-white'>
            <div className='grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100'>
               {[
                  { label: 'Time at work', value: totals.gross },
                  { label: 'Break', value: totals.breaks },
                  { label: 'Total worked', value: totals.effective },
               ].map(({ label, value }) => (
                  <div key={label} className='px-5 py-3'>
                     <p className='mb-1 text-xs text-gray-700'>{label}</p>
                     <p className='text-lg font-semibold tabular-nums text-gray-900'>
                        {formatDurationString(value)}
                     </p>
                  </div>
               ))}
            </div>

            <div className='divide-y divide-gray-100'>
               {day.sessions.map((session) => (
                  <section key={session.id} className='px-5 py-4'>
                     <div className='flex items-center justify-between gap-3'>
                        <h3 className='flex items-center gap-2 text-sm font-semibold tabular-nums text-gray-900'>
                           <span className='h-2.5 w-2.5 rounded-[3px] bg-emerald-500' />
                           {renderFormateTime(session.punch_in_time)} –{' '}
                           {session.punch_out_time
                              ? renderFormateTime(session.punch_out_time)
                              : isSessionOngoing(session)
                                ? 'Now'
                                : 'No punch-out'}
                           {session.is_work_from_home && (
                              <span className='rounded bg-gray-100 px-1.5 py-1 text-[11px] font-medium leading-none text-gray-700'>
                                 Work from home
                              </span>
                           )}
                        </h3>
                        <span className='text-sm font-semibold tabular-nums text-gray-900'>
                           {formatDurationString(
                              getSessionTotals(session).effective
                           )}
                        </span>
                     </div>

                     {session.is_regularize_required && (
                        <p className='mt-1 pl-[18px] text-xs text-blue-700'>
                           Needs correction
                        </p>
                     )}

                     {session.breaks.length === 0 ? (
                        <p className='mt-2 pl-[18px] text-sm text-gray-700'>
                           No breaks
                        </p>
                     ) : (
                        <ul className='mt-2 space-y-1.5'>
                           {session.breaks.map((item) => (
                              <li
                                 key={item.id}
                                 className='flex items-center justify-between text-sm tabular-nums text-gray-700'
                              >
                                 <span className='flex items-center gap-2'>
                                    <span className='h-1 w-2.5 rounded-full bg-amber-400' />
                                    Break{' '}
                                    {renderFormateTime(item.break_start_time)} –{' '}
                                    {item.break_end_time
                                       ? renderFormateTime(item.break_end_time)
                                       : 'Now'}
                                 </span>
                                 <span>
                                    {formatHoursToHM(
                                       calculateEffectiveBreakHours([item])
                                    )}
                                 </span>
                              </li>
                           ))}
                        </ul>
                     )}
                  </section>
               ))}
            </div>
         </div>
      </DialogModalContainer>
   );
}

export default ShowAttendanceSessionModal;
