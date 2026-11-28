// Builds the detail-page link for a job.
// Internal jobs use their Mongo _id. External jobs have no database id, so the
// link carries the external id AND its source (ids are only unique per source).
export const isExternalJob = (job) =>
  Boolean(job.source) || !/^[0-9a-fA-F]{24}$/.test(job._id || '');

export const jobLink = (job) =>
  isExternalJob(job)
    ? `/jobs/${encodeURIComponent(job.id)}${job.source ? `?source=${encodeURIComponent(job.source)}` : ''}`
    : `/jobs/${job._id}`;
