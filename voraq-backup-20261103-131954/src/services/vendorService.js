import api from './api';

export const getClients = () => api.get('/vendor/clients').then(({ data }) => data.data.clients);
export const createClient = (payload) => api.post('/vendor/clients', payload).then(({ data }) => data.data.client);
export const getSubmissions = (params = {}) =>
  api.get('/vendor/submissions', { params }).then(({ data }) => data.data.submissions);
export const createSubmission = (payload) =>
  api.post('/vendor/submissions', payload).then(({ data }) => data.data.submission);
export const getReceivedSubmissions = () =>
  api.get('/vendor/submissions/received').then(({ data }) => data.data.submissions);
export const updateSubmissionStatus = (id, status) =>
  api.patch(`/vendor/submissions/${id}/status`, { status }).then(({ data }) => data.data.submission);
