import api from './api';

export const getAssessmentCategories = () =>
  api.get('/assessments/categories').then(({ data }) => data.data);

export const getAssessmentById = (id) =>
  api.get(`/assessments/${id}`).then(({ data }) => data.data);

export const submitAssessment = (id, answers, timeSpentSeconds = 0) =>
  api.post(`/assessments/${id}/take`, { answers, timeSpentSeconds }).then(({ data }) => data.data);

export const getMyResults = () =>
  api.get('/assessments/my').then(({ data }) => data.data);

export const searchFreelancers = (params) =>
  api.get('/assessments/search', { params }).then(({ data }) => data.data);
