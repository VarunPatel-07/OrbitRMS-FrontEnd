import { ReactNode } from 'react';

/** White cells in one bordered row. Wraps on small screens. */
function SummaryStrip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className='flex shrink-0 flex-wrap [&>*]:basis-[170px] gap-px overflow-hidden rounded-lg border border-[#d9dfe9] bg-[#e5e9f1]'
    >
      {children}
    </section>
  );
}

export default SummaryStrip;
