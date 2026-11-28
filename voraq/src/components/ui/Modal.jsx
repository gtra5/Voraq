import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useId } from 'react';
import { X } from 'lucide-react';

// Dialog card. Every colour comes from the theme tokens (bg-elevated, text-ink,
// border-line…) so the card and the text inside it always flip together between
// light and dark. Never hard-code bg-white here: the content inside uses
// text-ink, which turns near-white in dark mode.
const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
}) => {
  const titleId = useId();

  // Lock page scroll while open, and restore whatever it was before
  // (so two stacked dialogs don't unlock the page too early).
  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);

  // Escape closes the dialog.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-scrim backdrop-blur-sm"
            aria-hidden="true"
          />
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={title ? titleId : undefined}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto max-h-[90vh] w-full ${SIZES[size] || SIZES.md} overflow-y-auto rounded-2xl border border-line bg-elevated text-ink shadow-[var(--shadow-pop)]`}
            >
              <div className="flex items-center justify-between gap-4 border-b border-line p-6">
                {title ? (
                  <h2 id={titleId} className="text-xl font-semibold text-ink">{title}</h2>
                ) : <span />}
                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="-m-2 flex size-9 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-sunken hover:text-ink"
                    aria-label="Close dialog"
                  >
                    <X className="size-5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="p-6">
                {children}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Modal;
