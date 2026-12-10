import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useNotificationStore } from '../stores/notificationStore';
import { useChatStore } from '../stores/chatStore';
import { initializeSocket, disconnectSocket, socketEvents } from '../lib/socket';
import { getAccessToken } from '../services/api';
import { getNotifications } from '../services/notificationService';

// Owns the socket lifecycle: connect once authenticated, disconnect on logout,
// and fan socket events out to the notification + chat stores.
const SocketSync = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const tokenReady = useAuthStore((s) => s.tokenReady);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      return undefined;
    }

    // Wait until the in-memory access token exists before the socket tries to authenticate with it.
    if (!tokenReady) return undefined;

    const socket = initializeSocket(getAccessToken());
    if (!socket) return undefined;

    const refreshNotifications = () => {
      getNotifications()
        .then((res) => {
          useNotificationStore.getState().setNotifications(res.notifications || []);
          useNotificationStore.getState().setUnreadCount(res.unreadCount ?? 0);
        })
        .catch(() => {});
    };

    const onNewMessage = (message) => {
      const convId = message.conversation?.toString?.() || message.conversation;
      const active = useChatStore.getState().activeConversation;
      if (!active || active.id !== convId) {
        useChatStore.getState().incrementUnread();
      }
    };

    socket.on(socketEvents.NOTIFICATION, refreshNotifications);
    socket.on(socketEvents.NEW_MESSAGE, onNewMessage);

    return () => {
      socket.off(socketEvents.NOTIFICATION, refreshNotifications);
      socket.off(socketEvents.NEW_MESSAGE, onNewMessage);
      disconnectSocket();
    };
  }, [isAuthenticated, tokenReady]);

  return null;
};

export default SocketSync;