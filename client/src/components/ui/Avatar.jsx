import { getInitials } from '../../lib/constants';

export default function Avatar({ user, size = 'md', online = false, className = '' }) {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt={user.fullName || 'Student avatar'}
          className={`${sizes[size]} rounded-full object-cover ring-2 ring-white bg-[#E6ECE7]`}
        />
      ) : (
        <div
          className={`${sizes[size]} rounded-full bg-[#145C45] text-[#C8EF87] font-semibold flex items-center justify-center ring-2 ring-white`}
        >
          {getInitials(user?.fullName || 'CC')}
        </div>
      )}
      {online && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#20A477] ring-2 ring-white" />
      )}
    </div>
  );
}
