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
      tokenReady: false, // true once an access token exists in memory (kept up to date by services/api.js)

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
        // Never signed in on this browser: there is nothing to restore, so make NO network calls.
        // (Before, every first visit sent two requests that were bound to fail, and the sign-in page waited for them.)
        if (!get().isAuthenticated) {
          set({ loading: false });
          return;
        }

        // Signed in before: show the app straight away from the saved profile, and re-check the session in the background.
        set({ loading: false });
        try {
          await apiRefreshToken();
          const me = await getMe();
          set({ user: me, isAuthenticated: true });
        } catch (err) {
          const status = err?.response?.status;
          // Only an answer of "not allowed" proves the login has ended. Being offline or the server
          // waking up does not, so keep the saved session and let the next request try again.
          if (status === 401 || status === 403) get().clearAuth();
        }
      },
    }),
    {
      name: 'voraq-auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);