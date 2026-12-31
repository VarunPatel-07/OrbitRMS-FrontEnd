import EmployeeProfilePicture from '@/components/EmployeeProfilePicture';

/** Profile picture, or initials when there is none */
function EmployeeAvatar({
  name = '',
  profilePicture,
  size,
}: {
  name?: string;
  profilePicture?: string | null;
  size: number;
}) {
  if (profilePicture?.trim())
    return (
      <EmployeeProfilePicture
        width={size}
        height={size}
        profilePicture={profilePicture}
      />
    );

  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : '']
    .map((word) => word?.[0] ?? '')
    .join('')
    .toUpperCase();

  return (
    <span
      aria-hidden='true'
      className='flex shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#9a9ba3] to-[#6e6f78] font-semibold text-white'
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

export default EmployeeAvatar;
