import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { useToastStore } from '../stores/toastStore';

const TYPE_STYLES = {
  success: { Icon: CheckCircle2, color: 'text-success' },
  error: { Icon: AlertCircle, color: 'text-danger' },
  warning: { Icon: AlertTriangle, color: 'text-warning' },
  info: { Icon: Info, color: 'text-info' },
};

export const ToastProvider = ({ children }) => {
  const { toasts, dismiss } = useToastStore();

  return (
    <>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-4 z-[90] flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const { Icon, color } = TYPE_STYLES[t.type] || TYPE_STYLES.info;
            return (
              <motion.div
                key={t.id}
                layout
                role={t.type === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-elevated py-3 pr-2 pl-4 shadow-[var(--shadow-pop)]"
              >
                <Icon size={18} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
                <span className="flex-1 pt-px text-sm font-medium text-ink">{t.message}</span>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  className="-my-1 flex size-8 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-sunken hover:text-ink"
                  aria-label="Dismiss"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
};
