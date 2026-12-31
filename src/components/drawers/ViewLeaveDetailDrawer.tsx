import { FaRegFileLines } from 'react-icons/fa6';
import { IoClose } from 'react-icons/io5';

import {
  LeaveUploadedDocumentObject,
  ViewLeaveDataModalInterface,
} from '@/interface/LeavesModule.interface';
import EmployeeAvatar from '@/modules/leaves/components/EmployeeAvatar';
import LeaveStatusBadge from '@/modules/leaves/components/LeaveStatusBadge';
import { formatDays, formatWeekday } from '@/modules/leaves/leaves.utils';

import Button from '@/components/common/Button';
import { formateDate, formatIsoDate } from '@/utils/helpers/commonHelpers';
import {
  FormateLeaveHalf,
  LeaveInfoRow,
  LeaveSectionTitle,
} from '@/utils/helpers/helpers';

import CommonDrawerContainer from '../common/CommonDrawerContainer';

const DOCUMENT_ACTION_CLASS =
  'shrink-0 rounded-md px-2 py-1 text-sm font-medium text-[#0b5cd6] transition-colors hover:bg-blue-50';
const FOOTER_BUTTON_CLASS =
  'h-11 whitespace-nowrap rounded-md px-5 text-sm font-semibold transition-[transform,background-color] duration-150 ease-out active:scale-[0.97]';

function ViewLeaveDetailDrawer({
  leaveDetails,
  defaultDateFormate,
  showModal,
  updateLeaveLoader,
  toggleViewLeaveDetails,
  updateTheLeaveRequest,
}: ViewLeaveDataModalInterface) {
  const downloadFileWithName = async (url: string, fileName: string) => {
    try {
      const response = await fetch(url, { mode: 'cors' });
      const blob = await response.blob();

      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = blobUrl;
      link.download = fileName; // ✅ force filename
      document.body.appendChild(link);
      link.click();

      // cleanup
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const createdBy = leaveDetails?.created_by
    ? JSON.parse(leaveDetails.created_by)
    : null;
  const updatedBy = leaveDetails?.updated_by
    ? JSON.parse(leaveDetails.updated_by)
    : null;

  const employee =
    'employee_info' in leaveDetails ? leaveDetails.employee_info : null;
  const documents: LeaveUploadedDocumentObject[] = leaveDetails?.documents
    ? JSON.parse(leaveDetails.documents)
    : [];

  const getAuditText = (
    date: string | null,
    person: { first_name: string; last_name: string } | null
  ) => {
    if (!date) return 'Not updated';
    const formattedDate = formateDate(date, defaultDateFormate);
    return person
      ? `${formattedDate} by ${person.first_name} ${person.last_name}`
      : formattedDate;
  };

  const isPending = leaveDetails.status === 'pending';
  const canDecide = !!updateTheLeaveRequest && isPending;
  const canCancel =
    !!updateTheLeaveRequest &&
    (isPending || leaveDetails.status === 'approved');

  return (
    <CommonDrawerContainer
      show={showModal}
      onClose={toggleViewLeaveDetails}
      closeOnOutsideClick={false}
      direction='RIGHT'
      minWidth='500px'
      maxWidth='500px'
    >
      <div className='flex h-full w-full flex-col bg-[#f3f5f9]'>
        <div className='flex items-center justify-between border-b border-[#d9dfe9] bg-white px-6 py-4'>
          <div className='flex items-center gap-4'>
            <h2 className='text-lg font-bold text-[#15233b]'>Leave request</h2>
            <LeaveStatusBadge status={leaveDetails.status} />
          </div>
          <Button
            type='button'
            aria-label='Close'
            onClick={() => toggleViewLeaveDetails()}
            className='rounded-md border border-[#c8d0de] bg-white p-1.5 text-lg text-[#15233b] transition-colors hover:bg-[#f3f5f9]'
          >
            <IoClose />
          </Button>
        </div>

        <div className='hide-scrollbar flex-1 overflow-y-auto px-6 py-6'>
          {employee && (
            <div className='mb-5 flex items-center gap-3'>
              <EmployeeAvatar
                size={48}
                name={employee.full_name}
                profilePicture={employee.profile_picture}
              />
              <div className='min-w-0'>
                <p className='truncate text-base font-semibold text-[#15233b]'>
                  {employee.full_name}
                </p>
                <p className='text-sm text-[#51607a]'>
                  {employee.employee_code}
                </p>
              </div>
            </div>
          )}

          {/* What is asked for: how long, which leave, when */}
          <div className='rounded-lg border border-[#d9dfe9] bg-white p-5 '>
            <dl className='grid grid-cols-2 gap-4'>
              {[
                {
                  label: 'From',
                  date: leaveDetails.start_date,
                  half: leaveDetails.start_half,
                },
                {
                  label: 'To',
                  date: leaveDetails.end_date,
                  half: leaveDetails.end_half,
                },
              ].map(({ label, date, half }) => (
                <div key={label}>
                  <dt className='mb-1 text-[13px] text-[#51607a]'>{label}</dt>
                  <dd>
                    <p className='text-xl font-bold tabular-nums text-[#15233b]'>
                      {formatIsoDate(date, defaultDateFormate)}
                    </p>
                    <p className='mt-0.5 text-sm text-[#51607a]'>
                      {formatWeekday(date, 'long')}, {FormateLeaveHalf(half)}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
            <div className='mt-5 flex items-center justify-between gap-4 border-t border-[#e5e9f1] pt-4'>
              <p className='min-w-0 text-sm text-[#15233b]'>
                <span className='block truncate'>
                  {leaveDetails.leave_name} ({leaveDetails.leave_code})
                </span>
              </p>
              <p className='shrink-0 text-base font-semibold tabular-nums text-[#15233b]'>
                {formatDays(leaveDetails.total_days)}
              </p>
            </div>
          </div>

          <LeaveSectionTitle>Reason</LeaveSectionTitle>
          <p className='rounded-lg border border-[#d9dfe9] bg-white px-5 py-4  whitespace-pre-line break-words text-sm leading-relaxed text-[#15233b]'>
            {leaveDetails.description || 'No reason given'}
          </p>

          {documents.length > 0 && (
            <>
              <LeaveSectionTitle>Documents</LeaveSectionTitle>
              <ul className='space-y-2'>
                {documents.map((doc, index) => (
                  <li
                    key={index}
                    className='flex items-center gap-3 rounded-lg border border-[#d9dfe9] bg-white px-5 py-3 '
                  >
                    <FaRegFileLines className='shrink-0 text-gray-600' />
                    <p
                      className='flex-1 truncate text-sm text-[#15233b]'
                      title={doc?.file_name}
                    >
                      {doc?.file_name}
                    </p>
                    {doc?.file_type?.toLocaleLowerCase()?.includes('pdf') ? (
                      <a
                        href={doc.media_asset_url}
                        target='_blank'
                        rel='noopener noreferrer'
                        className={DOCUMENT_ACTION_CLASS}
                      >
                        Open
                      </a>
                    ) : (
                      <button
                        type='button'
                        onClick={() =>
                          downloadFileWithName(
                            doc?.original_url,
                            doc?.file_name || 'document'
                          )
                        }
                        className={DOCUMENT_ACTION_CLASS}
                      >
                        Download
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}

          <LeaveSectionTitle>More details</LeaveSectionTitle>
          <dl className='rounded-lg border border-[#d9dfe9] bg-white px-5 py-1.5 '>
            <LeaveInfoRow
              label='Planned leave'
              value={leaveDetails.is_planned ? 'Yes' : 'No'}
            />
            <LeaveInfoRow
              label='Approver'
              value={leaveDetails.reporting_manager?.full_name || '–'}
            />
            {leaveDetails.notify_to_users?.length > 0 && (
              <LeaveInfoRow
                label='Notified'
                value={leaveDetails.notify_to_users
                  .map((item) => item.full_name)
                  .join(', ')}
              />
            )}
            {documents.length === 0 && (
              <LeaveInfoRow label='Documents' value='None' />
            )}
            <LeaveInfoRow
              label='Requested'
              value={getAuditText(leaveDetails.created_at, createdBy)}
            />
            <LeaveInfoRow
              label='Last updated'
              value={getAuditText(leaveDetails.updated_at, updatedBy)}
            />
          </dl>
        </div>

        {updateTheLeaveRequest && (canDecide || canCancel) && (
          <div className='flex items-center gap-3 border-t border-[#e5e9f1] bg-white px-6 py-4'>
            {canCancel && (
              <Button
                type='button'
                className={`${FOOTER_BUTTON_CLASS} mr-auto bg-[#c4000f] text-white hover:bg-[#a3000c]`}
                onClick={() =>
                  updateTheLeaveRequest(leaveDetails.id, 'cancelled')
                }
                disabled={!!updateLeaveLoader}
                loader={updateLeaveLoader === 'cancelled'}
                loaderText='Canceling...'
              >
                Cancel Request
              </Button>
            )}
            {canDecide && (
              <>
                <Button
                  type='button'
                  className={`${FOOTER_BUTTON_CLASS} border border-[#c8d0de] bg-white text-[#15233b] hover:bg-[#f3f5f9]`}
                  onClick={() =>
                    updateTheLeaveRequest(leaveDetails.id, 'rejected')
                  }
                  disabled={!!updateLeaveLoader}
                  loader={updateLeaveLoader === 'rejected'}
                  loaderText='Rejecting...'
                  theme='dark'
                >
                  Reject
                </Button>
                <Button
                  type='button'
                  className={`${FOOTER_BUTTON_CLASS} bg-[var(--them-green-color)] text-white hover:bg-[var(--them-green-light-color)]`}
                  onClick={() =>
                    updateTheLeaveRequest(leaveDetails.id, 'approved')
                  }
                  disabled={!!updateLeaveLoader}
                  loader={updateLeaveLoader === 'approved'}
                  loaderText='Approving...'
                >
                  Approve
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </CommonDrawerContainer>
  );
}

export default ViewLeaveDetailDrawer;
