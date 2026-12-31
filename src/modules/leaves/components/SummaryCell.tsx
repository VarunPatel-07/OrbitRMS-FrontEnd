import { IconType } from 'react-icons';

const ICON_TONE = {
  blue: 'bg-[#e8f0fe] text-[#0b5cd6]',
  green: 'bg-[#dff5e7] text-[#0d5c33]',
  amber: 'bg-[#fff3d6] text-[#7a4b00]',
  red: 'bg-[#fde4e4] text-[#9b1c1c]',
  grey: 'bg-[#e9ecf1] text-[#3f4a5c]',
};

/** One cell of the summary strip: label, big number and an icon */
function SummaryCell({
  label,
  title,
  value,
  note,
  Icon,
  tone = 'blue',
  isLoading = false,
}: {
  label: string;
  title?: string;
  value: number | string;
  note?: string;
  Icon: IconType;
  tone?: keyof typeof ICON_TONE;
  isLoading?: boolean;
}) {
  return (
    <div className='min-w-[170px] shrink-0 grow bg-white px-5 py-4'>
      <h3 className='truncate text-[13px] text-[#51607a]' title={title}>
        {label}
      </h3>
      <div className='mt-1 flex h-[33px] items-center justify-between gap-2'>
        {isLoading ? (
          <span className='h-6 w-12 animate-pulse rounded bg-[#e5e9f1]' />
        ) : (
          <p className='whitespace-nowrap text-[13px] tabular-nums text-[#51607a]'>
            <span className='mr-1 text-[26px] font-bold leading-tight text-[#15233b]'>
              {value}
            </span>
            {note}
          </p>
        )}
        <span
          aria-hidden='true'
          className={`flex size-8 shrink-0 items-center justify-center rounded-md ${ICON_TONE[tone]}`}
        >
          <Icon size={18} />
        </span>
      </div>
    </div>
  );
}

export default SummaryCell;
