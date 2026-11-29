import api, { setAccessToken, clearAccessToken } from './api';

// POST /api/auth/pre-register — validates + sends OTP, does NOT create user
export const preRegister = (payload) =>
  api.post('/auth/pre-register', payload).then(({ data }) => data);

// POST /api/auth/register — verifies OTP, creates user, returns accessToken + user
export const register = (email, otp) =>
  api.post('/auth/register', { email, otp }).then(({ data }) => {
    if (data.data?.accessToken) setAccessToken(data.data.accessToken);
    return data;
  });

// POST /api/auth/login — checks the password and starts the session straight away (no emailed code).
// Returns { data: { accessToken, user } }
export const login = (email, password) =>
  api.post('/auth/login', { email, password }).then(({ data }) => {
    if (data.data?.accessToken) setAccessToken(data.data.accessToken);
    return data;
  });

// POST /api/auth/logout
export const logout = () =>
  api.post('/auth/logout').finally(() => clearAccessToken());

// POST /api/auth/refresh-token — relies on httpOnly cookie, no body needed
export const refreshToken = () =>
  api.post('/auth/refresh-token').then(({ data }) => {
    if (data.data?.accessToken) setAccessToken(data.data.accessToken);
    return data.data.accessToken;
  });

// GET /api/auth/me
export const getMe = () =>
  api.get('/auth/me').then(({ data }) => data.data.user);

// POST /api/auth/forgot-password
export const forgotPassword = (email) =>
  api.post('/auth/forgot-password', { email }).then(({ data }) => data);

// POST /api/auth/reset-password
export const resetPassword = (email, otp, newPassword) =>
  api.post('/auth/reset-password', { email, otp, newPassword }).then(({ data }) => data);

// POST /api/auth/resend-otp  — type: 'registration'|'email_verification'|'password_reset'|'login'
export const resendOtp = (email, type) =>
  api.post('/auth/resend-otp', { email, type }).then(({ data }) => data);
