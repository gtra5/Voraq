import { useId } from 'react';

const Input = ({ label, error, helperText, icon, className = '', id, ...props }) => {
  const autoId = useId();
  const inputId = id || autoId;
  const hintId = `${inputId}-hint`;
  const describedBy = error || helperText ? hintId : undefined;

  return (
    <div className={className}>
      {label && <label htmlFor={inputId} className="field-label">{label}</label>}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink-3 [&_svg]:size-4">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`field ${icon ? 'pl-10' : ''}`}
          {...props}
        />
      </div>
      {error ? (
        <p id={hintId} className="field-error">{error}</p>
      ) : helperText ? (
        <p id={hintId} className="field-hint">{helperText}</p>
      ) : null}
    </div>
  );
};

export default Input;
