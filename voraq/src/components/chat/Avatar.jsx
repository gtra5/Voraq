import { resolveFileUrl } from '../../utils/fileUrl';
const SIZES = { sm: 'size-9 text-sm', md: 'size-10 text-sm', lg: 'size-12 text-base' };

const Avatar = ({ user, size = 'md' }) => {
  const ini = (user?.firstName?.[0] || user?.company?.name?.[0] || user?.email?.[0] || '?').toUpperCase();
  return user?.avatar
    ? <img src={resolveFileUrl(user.avatar)} alt="" className={`${SIZES[size]} shrink-0 rounded-full object-cover`} />
    : (
      <span className={`${SIZES[size]} flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-ink`} aria-hidden="true">
        {ini}
      </span>
    );
};

export default Avatar;
