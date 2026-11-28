import { Loader2 } from 'lucide-react';
import { buttonClasses } from './buttonStyles';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={buttonClasses({ variant, size, className })}
    {...props}
  >
    {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
    {children}
  </button>
);

export default Button;
