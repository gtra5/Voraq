import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useChatStore = create(
  persist(
    (set) => ({
      activeConversation: null,
      messages: [],
      unreadCount: 0,
      typingUsers: [],

      setActiveConversation: (conversation) => {
        set({ activeConversation: conversation });
      },

      setMessages: (messages) => {
        set({ messages });
      },

      addMessage: (message) => {
        set((state) => ({ messages: [...state.messages, message] }));
      },

      setUnreadCount: (count) => {
        set({ unreadCount: count });
      },

      incrementUnread: () => {
        set((state) => ({ unreadCount: state.unreadCount + 1 }));
      },

      clearUnread: () => {
        set({ unreadCount: 0 });
      },

      setTypingUsers: (users) => {
        set({ typingUsers: users });
      },

      addTypingUser: (user) => {
        set((state) => ({
          typingUsers: [...state.typingUsers.filter((u) => u.id !== user.id), user],
        }));
      },

      removeTypingUser: (userId) => {
        set((state) => ({
          typingUsers: state.typingUsers.filter((u) => u.id !== userId),
        }));
      },

      clearChat: () => {
        set({
          activeConversation: null,
          messages: [],
          unreadCount: 0,
          typingUsers: [],
        });
      },
    }),
    {
      name: 'voraq-chat-storage',
      partialize: (state) => ({ activeConversation: state.activeConversation }),
    }
  )
);