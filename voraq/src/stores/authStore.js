import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { refreshToken as apiRefreshToken, getMe, logout as apiLogout } from '../services/authService';
import { clearAccessToken } from '../services/api';
import { useBillingStore } from './billingStore';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      loading: true,

      setAuthUser: (userData) => {
        set({ user: userData, isAuthenticated: true });
      },

      clearAuth: () => {
        set({ user: null, isAuthenticated: false });
        clearAccessToken();
        useBillingStore.getState().reset(); // never show the previous account's plan
      },

      logout: async () => {
        try {
          await apiLogout();
        } catch {
          // ignore logout errors
        }
        get().clearAuth();
      },

      restoreSession: async () => {
        try {
          await apiRefreshToken();
          const me = await getMe();
          set({ user: me, isAuthenticated: true, loading: false });
        } catch {
          set({ user: null, isAuthenticated: false, loading: false });
        }
      },
    }),
    {
      name: 'voraq-auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);