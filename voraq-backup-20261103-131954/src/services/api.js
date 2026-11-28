/**
 * Axios instance — in-memory token, withCredentials for httpOnly refresh cookie.
 * On 401: attempt one silent refresh, then logout.
 */
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Access token lives in memory only — NOT localStorage
let _accessToken = null;

export const setAccessToken = (token) => {
  _accessToken = token;
};
export const getAccessToken = () => _accessToken;
export const clearAccessToken = () => {
  _accessToken = null;
};

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // sends httpOnly refresh cookie on every request
  headers: { "Content-Type": "application/json" },
});

// Attach in-memory access token
api.interceptors.request.use((config) => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`;
  }
  return config;
});

// One-shot refresh on 401
let _refreshing = false;
let _refreshQueue = [];

const processQueue = (error, token) => {
  _refreshQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  _refreshQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (_refreshing) {
        return new Promise((resolve, reject) => {
          _refreshQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }
      original._retry = true;
      _refreshing = true;
      try {
        const { data } = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true },
        );
        const newToken = data.data.accessToken;
        setAccessToken(newToken);
        processQueue(null, newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        // A 429 means the refresh was never actually attempted by the server —
        // don't treat that as an invalid session. Only force logout on a real
        // auth failure (401/403 from the refresh endpoint itself).
        if (refreshErr.response?.status !== 429) {
          clearAccessToken();
          window.dispatchEvent(new CustomEvent("auth:logout"));
        }
        return Promise.reject(refreshErr);
      } finally {
        _refreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
