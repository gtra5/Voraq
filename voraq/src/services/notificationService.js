import api from './api';

// Normalize the backend Notification doc (isRead/_id) into the store shape (read/id).
const toClientNotification = (n) => ({
  id: n._id?.toString?.() || n.id,
  type: n.type,
  title: n.title,
  message: n.message,
  data: n.data,
  actionUrl: n.actionUrl,
  relatedEntity: n.relatedEntity,
  createdAt: n.createdAt,
  read: !!n.isRead,
});

export const getNotifications = (params) =>
  api.get('/notifications', { params }).then(({ data }) => ({
    notifications: (data.data.notifications || []).map(toClientNotification),
    pagination: data.data.pagination,
    unreadCount: data.data.unreadCount ?? 0,
  }));

export const getNotificationById = (notificationId) =>
  api.get(`/notifications/${notificationId}`).then(({ data }) => toClientNotification(data.data.notification));

export const getUnreadCount = () =>
  api.get('/notifications/unread-count').then(({ data }) => data.data.count ?? 0);

export const markNotificationAsRead = (notificationId) =>
  api.put(`/notifications/${notificationId}/read`).then(({ data }) => data);

export const markNotificationAsUnread = (notificationId) =>
  api.put(`/notifications/${notificationId}/unread`).then(({ data }) => data);

export const markAllNotificationsAsRead = () =>
  api.put('/notifications/read-all').then(({ data }) => data);

export const deleteNotification = (notificationId) =>
  api.delete(`/notifications/${notificationId}`).then(({ data }) => data);

export const deleteReadNotifications = () =>
  api.delete('/notifications/read').then(({ data }) => data);