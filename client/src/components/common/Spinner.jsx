import { FiLoader } from 'react-icons/fi';

export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' };
  return <FiLoader className={`animate-spin text-primary-600 dark:text-primary-400 ${sizes[size]} ${className}`} />;
};

export const PageLoader = ({ label = 'Loading...' }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 py-12">
    <Spinner size="lg" />
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
  </div>
);

export default Spinner;
