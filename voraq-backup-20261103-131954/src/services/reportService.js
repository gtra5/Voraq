import api from './api';

// Must match REPORT_REASONS in jobseekBackend's models/Report.js — the
// backend rejects anything else with a 422.
export const REPORT_REASONS = [
  { value: 'fraud_scam', label: 'Fraud or scam', hint: 'Asks for money, fees, or sensitive details' },
  { value: 'fake_job', label: 'Fake job posting', hint: 'The job or company doesn\'t seem real' },
  { value: 'harassment', label: 'Harassment', hint: 'Abusive, threatening, or unwelcome messages' },
  { value: 'spam', label: 'Spam', hint: 'Repeated or irrelevant messages' },
  { value: 'inappropriate_content', label: 'Inappropriate content', hint: 'Offensive or unsuitable material' },
  { value: 'other', label: 'Something else', hint: 'Anything not covered above' },
];

export const REPORT_DETAILS_MAX = 2000;

// POST /api/reports — reports are reviewed by Voraq admins; nothing here
// takes action on the account by itself.
export const reportUser = ({ reportedUserId, reason, details, conversationId, jobId }) =>
  api
    .post('/reports', {
      reportedUserId,
      reason,
      details: details?.trim() || undefined,
      conversationId: conversationId || undefined,
      jobId: jobId || undefined,
    })
    .then(({ data }) => data.data.report);
