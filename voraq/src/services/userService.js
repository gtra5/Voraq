import api from './api';

export const getUserById = (id) =>
  api.get(`/users/${id}`).then(({ data }) => data.data.user);

export const getPublicProfile = (id) =>
  api.get(`/users/${id}/public`).then(({ data }) => data.data.profile);


export const updateProfile = (payload) =>
  api.put('/users/profile', payload).then(({ data }) => data.data.user);

export const updateJobSeekerProfile = (payload) =>
  api.put('/users/jobseeker-profile', payload).then(({ data }) => data.data.user);

export const updateEmployerProfile = (payload) =>
  api.put('/users/employer-profile', payload).then(({ data }) => data.data.user);

export const updateNotificationSettings = (payload) =>
  api.put('/users/notification-settings', payload).then(({ data }) => data);

export const updateProfessions = (professions) =>
  api.patch('/users/me/professions', { professions }).then(({ data }) => data.data.professions);

export const deleteAccount = (password) =>
  api.delete('/users/account', { data: { password } }).then(({ data }) => data);

// Upload endpoints — send multipart/form-data.
// The shared axios instance defaults to Content-Type: application/json, and with that
// header axios turns a FormData body into JSON — the file is dropped and the server
// answers 400 "No ... file provided". Overriding the header sends the real file.
const uploadField = (url, file, fieldName) => {
  const form = new FormData();
  form.append(fieldName, file);
  return api
    .put(url, form, { headers: { 'Content-Type': 'multipart/form-data' } })
    .then(({ data }) => data.data);
};

export const uploadAvatar = (file) => uploadField('/users/avatar', file, 'avatar');

export const uploadResume = (file) => uploadField('/users/resume', file, 'resume');

// A short-lived link to the signed-in job seeker's own résumé (the file bucket is private).
export const getMyResumeLink = ({ download = false } = {}) =>
  api.get('/users/me/resume-link', { params: download ? { download: 1 } : undefined }).then(({ data }) => data.data.url);

export const uploadCompanyLogo = (file) => uploadField('/users/company-logo', file, 'logo');