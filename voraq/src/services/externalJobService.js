import api from './api';

// Wraps the backend's /api/external-jobs endpoints.
// /all returns a flattened, paginated list that matches the internal
// getJobs() shape ({ jobs, pagination }), so the JobBoard can merge both.

export const getExternalJobs = (params) =>
  api.get('/external-jobs/all', { params }).then(({ data }) => data.data);

export const getExternalJobsAggregate = (params) =>
  api.get('/external-jobs/aggregate', { params }).then(({ data }) => data.data);

export const getExternalSources = () =>
  api.get('/external-jobs/sources').then(({ data }) => data.data);

export const getExternalCategories = () =>
  api.get('/external-jobs/categories').then(({ data }) => data.data);

// One external job by id (+ source). Used by the job detail page so it never
// has to hunt for the job inside some other list.
export const getExternalJobById = (id, source) =>
  api
    .get('/external-jobs/job', { params: { id, ...(source && { source }) } })
    .then(({ data }) => data.data.job);
