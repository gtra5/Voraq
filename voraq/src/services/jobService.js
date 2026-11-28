import api from './api';

export const getJobs = (params) =>
  api.get('/jobs', { params }).then(({ data }) => data.data);

export const getJobById = (jobId) =>
  api.get(`/jobs/${jobId}`).then(({ data }) => data.data.job);

export const getSimilarJobs = (jobId, limit = 5) =>
  api.get(`/jobs/similar/${jobId}`, { params: { limit } }).then(({ data }) => data.data.jobs);

export const getCategories = () =>
  api.get('/jobs/categories').then(({ data }) => data.data.categories);

export const getLocations = () =>
  api.get('/jobs/locations').then(({ data }) => data.data.locations);

export const getProfessions = () =>
  api.get('/professions').then(({ data }) => data.data.professions);

export const getSkills = () =>
  api.get('/skills').then(({ data }) => data.data.skills);


// Employer only
export const createJob = (payload) =>
  api.post('/jobs', payload).then(({ data }) => data.data.job);

export const updateJob = (jobId, payload) =>
  api.put(`/jobs/${jobId}`, payload).then(({ data }) => data.data.job);

export const deleteJob = (jobId) =>
  api.delete(`/jobs/${jobId}`).then(({ data }) => data);

export const closeJob = (jobId) =>
  api.put(`/jobs/${jobId}`, { isActive: false }).then(({ data }) => data);

export const getMyJobs = (params) =>
  api.get('/jobs/employer/my-jobs', { params }).then(({ data }) => data.data);
