import { Link } from 'react-router-dom';
import mark from '../../assets/brand/logo-mark.png';

// Brand mark + wordmark. The mark is decorative; the link carries the name.
const Logo = ({ to = '/', compact = false, className = '', onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    aria-label="Voraq home"
    className={`inline-flex items-center gap-2.5 rounded-lg text-ink ${className}`}
  >
    <img src={mark} alt="" width="36" height="36" className={`shrink-0 object-contain transition-[width,height] duration-300 ${compact ? 'size-7' : 'size-9'}`} />
    <span className={`font-display leading-none tracking-[-0.02em] ${compact ? 'text-base' : 'text-lg'}`}>voraq</span>
  </Link>
);

export default Logo;
