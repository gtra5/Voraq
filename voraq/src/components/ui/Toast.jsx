import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const Toast = ({ 
  message, 
  type = 'success', 
  duration = 3000, 
  onClose 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const types = {
    success: { bg: 'bg-green-50', border: 'border-green-200', icon: '✓' },
    error: { bg: 'bg-red-50', border: 'border-red-200', icon: '✕' },
    warning: { bg: 'bg-yellow-50', border: 'border-yellow-200', icon: '⚠' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'ℹ' },
  };

  const config = types[type];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -20, x: '-50%' }}
          transition={{ duration: 0.2 }}
          className={`fixed top-4 left-1/2 -translate-x-1/2 ${config.bg} ${config.border} border rounded-lg shadow-md px-4 py-3 flex items-center gap-3 z-50`}
        >
          <span className="text-lg">{config.icon}</span>
          <span className="text-sm font-medium text-ink">{message}</span>
          <button
            onClick={() => {
              setIsVisible(false);
              setTimeout(onClose, 300);
            }}
            className="ml-2 text-ink/50 hover:text-ink transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;