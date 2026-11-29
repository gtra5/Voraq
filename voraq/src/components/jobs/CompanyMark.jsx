import { resolveFileUrl } from '../../utils/fileUrl';
const SIZES = {
  sm: 'size-9 rounded-xl text-sm',
  md: 'size-11 rounded-xl text-base',
  lg: 'size-14 rounded-2xl text-xl',
};

// Company logo, or the company's initial on a brand tile when there's no logo.
const CompanyMark = ({ name, logoUrl, size = 'md' }) =>
  logoUrl ? (
    <img src={resolveFileUrl(logoUrl)} alt="" className={`${SIZES[size]} shrink-0 border border-line bg-surface object-contain`} />
  ) : (
    <span className={`${SIZES[size]} flex shrink-0 items-center justify-center bg-brand-soft font-semibold text-brand-ink`} aria-hidden="true">
      {(name?.trim()?.[0] || 'V').toUpperCase()}
    </span>
  );

export default CompanyMark;
