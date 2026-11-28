import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const cls = 'mb-5 inline-flex items-center gap-1.5 rounded-md text-[0.8125rem] font-medium text-ink-3 transition-colors hover:text-ink';

// Quiet "back" affordance above a page title: a link with `to`, or a
// history-back button with `onClick`.
const BackLink = ({ to, onClick, label = 'Back' }) => (to
  ? <Link to={to} className={cls}><ArrowLeft size={14} aria-hidden="true" /> {label}</Link>
  : <button type="button" onClick={onClick} className={cls}><ArrowLeft size={14} aria-hidden="true" /> {label}</button>);

export default BackLink;
