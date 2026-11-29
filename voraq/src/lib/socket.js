import { io } from 'socket.io-client';

// VITE_API_URL ends in /api (e.g. https://api.voraq.com/api) because that is what the REST calls need.
// Socket.IO would read that "/api" as a channel name that doesn't exist ("Invalid namespace") and never
// connect, so connect to the server's address only.
const toOrigin = (url) => {
  try { return new URL(url).origin; } catch { return url; }
};
const SOCKET_URL = toOrigin(import.meta.env.VITE_API_URL || 'http://localhost:5000');

let socket = null;

export const initializeSocket = (token) => {
  if (socket) {
    socket.disconnect();
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    // No "transports" option on purpose. The default starts with plain HTTP and upgrades to websocket when
    // the network allows it. Forcing websocket first does NOT fall back: behind a proxy that doesn't pass
    // websockets (some hosts' edge servers), chat would never connect.
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

/**
 * Emit a socket event and await its acknowledgment, promise-style.
 * The server callback is expected to respond with { success, message }
 * on success or { success: false, error } on failure — see chatSocket.js's
 * send_message handler. Rejects on explicit failure, on timeout, or if
 * there's no connected socket to emit on.
 */
export const emitWithAck = (event, payload, timeoutMs = 8000) => {
  if (!socket || !socket.connected) {
    return Promise.reject(new Error('Not connected. Check your connection and try again.'));
  }
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('Message timed out. Check your connection and try again.'));
    }, timeoutMs);

    socket.emit(event, payload, (response) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (response?.success) resolve(response.message);
      else reject(new Error(response?.error || 'Failed to send message'));
    });
  });
};

export const socketEvents = {
  JOIN_CONVERSATION: 'join_conversation',
  LEAVE_CONVERSATION: 'leave_conversation',
  SEND_MESSAGE: 'send_message',
  MARK_READ: 'mark_read',
  TYPING: 'typing',
  STOP_TYPING: 'stop_typing',
  NEW_MESSAGE: 'new_message',
  MESSAGES_READ: 'messages_read',
  USER_TYPING: 'user_typing',
  USER_STOPPED_TYPING: 'user_stopped_typing',
  NOTIFICATION: 'notification',
  UNREAD_COUNT: 'unread_count',
  ERROR: 'error',
};