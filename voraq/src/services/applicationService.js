import api from './api';

export const applyToJob = (jobId, payload) =>
  api.post(`/applications/${jobId}`, payload).then(({ data }) => data.data.application);

export const getMyApplications = (params) =>
  api.get('/applications', { params }).then(({ data }) => data.data);

export const getApplicationById = (applicationId) =>
  api.get(`/applications/${applicationId}`).then(({ data }) => data.data.application);

export const withdrawApplication = (applicationId) =>
  api.put(`/applications/${applicationId}/withdraw`).then(({ data }) => data);

// Employer only
export const updateApplicationStatus = (applicationId, status) =>
  api.put(`/applications/${applicationId}/status`, { status }).then(({ data }) => data);

export const getJobApplications = (jobId, params) =>
  api.get(`/applications/employer/${jobId}`, { params }).then(({ data }) => data.data);

export const getEmployerApplications = (params) =>
  api.get('/applications/employer/all', { params }).then(({ data }) => data.data);
