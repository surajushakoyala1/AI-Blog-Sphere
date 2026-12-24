import { getInitials } from '@/utils/format';

export const Avatar = ({ src, name = 'User', size = 'md', className = '' }) => {
  const sizes = {
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} shrink-0 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 ${className}`}
      />
    );
  }

  return (
    <span
      className={`${sizes[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-primary-600 font-semibold text-white ring-2 ring-white dark:ring-slate-800 ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </span>
  );
};

export default Avatar;
