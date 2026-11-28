import api from './api';

export const getMyConversations = (params) =>
  api.get('/chat/conversations', { params }).then(({ data }) => data.data.conversations);

export const getOrCreateConversation = (payload) =>
  api.post('/chat/conversations', payload).then(({ data }) => data.data.conversation);

export const getConversationMessages = (conversationId, params) =>
  api.get(`/chat/conversations/${conversationId}/messages`, { params }).then(({ data }) => data.data.messages);

export const sendMessage = (conversationId, content) =>
  api.post(`/chat/conversations/${conversationId}/messages`, { content }).then(({ data }) => data.data.message);

export const markConversationRead = (conversationId) =>
  api.put(`/chat/conversations/${conversationId}/read`).then(({ data }) => data);
