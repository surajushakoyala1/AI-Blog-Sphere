const ROLE_STYLES = {
  reader: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  author: 'bg-primary-100 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300',
  admin: 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300',
};

export const RoleBadge = ({ role = 'reader' }) => (
  <span className={`badge capitalize ${ROLE_STYLES[role] || ROLE_STYLES.reader}`}>{role}</span>
);

export default RoleBadge;
