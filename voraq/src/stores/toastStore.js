import { create } from 'zustand';

const DEFAULT_DURATION = 3000;

let toastCounter = 0;

export const useToastStore = create((set, get) => ({
  toasts: [],
  timers: new Map(),

  dismiss: (id) => {
    const timers = get().timers;
    if (timers.has(id)) {
      clearTimeout(timers.get(id));
      timers.delete(id);
    }
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  show: ({ message, type = 'info', duration = DEFAULT_DURATION } = {}) => {
    if (!message) return;
    const id = ++toastCounter;
    set((state) => ({ toasts: [...state.toasts, { id, message, type, duration }] }));

    if (duration > 0) {
      const timer = setTimeout(() => get().dismiss(id), duration);
      set((state) => ({
        timers: new Map(state.timers).set(id, timer),
      }));
    }

    return id;
  },

  toast: {
    success: (message, opts) => get().show({ message, type: 'success', ...opts }),
    error: (message, opts) => get().show({ message, type: 'error', ...opts }),
    warning: (message, opts) => get().show({ message, type: 'warning', ...opts }),
    info: (message, opts) => get().show({ message, type: 'info', ...opts }),
  },
}));