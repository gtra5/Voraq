import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useNotificationStore = create(
  persist(
    (set) => ({
      unreadCount: 0,
      notifications: [],

      setNotifications: (notifications) => {
        set({ notifications });
      },

      addNotification: (notification) => {
        set((state) => ({
          notifications: [notification, ...state.notifications],
          unreadCount: state.unreadCount + 1,
        }));
      },

      markAsRead: (notificationId) => {
        set((state) => {
          const target = state.notifications.find((n) => n.id === notificationId);
          const wasUnread = !!target && !target.read;
          return {
            notifications: state.notifications.map((n) =>
              n.id === notificationId ? { ...n, read: true } : n
            ),
            // Only decrement if this notification was actually unread —
            // otherwise marking an already-read item "read" again (e.g. a
            // stray click, or a caller that forgets to check n.read first)
            // silently drained the count below the real total.
            unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
          };
        });
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        }));
      },

      removeNotification: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== notificationId),
          unreadCount: Math.max(0, state.unreadCount - (state.notifications.find((n) => n.id === notificationId)?.read ? 0 : 1)),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [], unreadCount: 0 });
      },

      setUnreadCount: (count) => {
        set({ unreadCount: count });
      },
    }),
    {
      name: 'voraq-notification-storage',
      partialize: (state) => ({ notifications: state.notifications, unreadCount: state.unreadCount }),
    }
  )
);