/**
 * Axios instance — in-memory token, withCredentials for httpOnly refresh cookie.
 * On 401: attempt one silent refresh, then logout.
 */
import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Access token lives in memory only — NOT localStorage
let _accessToken = null;

// tokenReady tells the rest of the app (the chat connection, for one) that a usable token now exists.
export const setAccessToken = (token) => { _accessToken = token; useAuthStore.setState({ tokenReady: !!token }); };
export const getAccessToken = () => _accessToken;
export const clearAccessToken = () => { _accessToken = null; useAuthStore.setState({ tokenReady: false }); };

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,          // sends httpOnly refresh cookie on every request
  headers: { 'Content-Type': 'application/json' },
});

// Attach in-memory access token
api.interceptors.request.use(async (config) => {
  let token = _accessToken;

  // A returning visitor sees the app before the new token has come back from the server. Rather than let every
  // request go out without one (each would fail with 401 and then retry), wait for the one shared refresh.
  const isAuthCall = String(config.url || '').includes('/auth/');
  if (!token && !isAuthCall && !config._retry && useAuthStore.getState().isAuthenticated) {
    try { token = await refreshAccessToken(); } catch { /* send it anyway: the 401 handler below decides what happens */ }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// One shared "refresh the login" request. If several things need a new access token at the same moment
// (the startup check plus pages that load data), they all wait for the SAME request instead of each sending one.
// It uses plain axios (not the `api` instance) so a failed refresh can never trigger another refresh.
let _refreshPromise = null;

export const refreshAccessToken = () => {
  if (!_refreshPromise) {
    _refreshPromise = axios
      .post(`${BASE_URL}/auth/refresh-token`, {}, { withCredentials: true })
      .then(({ data }) => {
        const token = data.data.accessToken;
        setAccessToken(token);
        return token;
      })
      .finally(() => { _refreshPromise = null; });
  }
  return _refreshPromise;
};

// On 401: refresh once, retry the request once, otherwise log out.
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        const token = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch (refreshErr) {
        clearAccessToken();
        useAuthStore.getState().clearAuth();
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
