import { useEffect, useState } from 'react';

export default function RenderCurrentTimeCard() {
   const [currentTime, setCurrentTime] = useState(new Date());

   useEffect(() => {
      const interval = setInterval(() => {
         setCurrentTime(new Date());
      }, 1000); // update every second

      return () => clearInterval(interval);
   }, []);

   const formattedTime = currentTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
   });
   const formattedDate = currentTime.toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
   });

   return (
      <div className='text-right'>
         <p className='text-base font-semibold tabular-nums text-gray-900'>
            {formattedTime}
         </p>
         <p className='text-sm text-gray-700'>{formattedDate}</p>
      </div>
   );
}
