import { useId } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Badge from '../ui/Badge';
import { formatters } from '../../utils/formatters';
import { computeMatchScore } from '../../utils/matching';
import { useAuth } from '../../hooks/useAuth';

const statusVariant = {
  pending: 'default', reviewed: 'primary', shortlisted: 'primary',
  interview: 'warning', offered: 'success', rejected: 'danger',
  withdrawn: 'default', hired: 'success',
};

// One icon per real category enum — swap freely, just keep the keys
// matching Job.js's category values exactly.
const CATEGORY_ICON = {
  'Web Development': 'M9.75 17L3 12l6.75-5M14.25 7L21 12l-6.75 5',
  'Mobile Development': 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z',
  'UI/UX Design': 'M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42',
  'Data Science': 'M3 3v18h18M18.7 8l-5.1 5.1-2.83-2.83L7 14',
  DevOps: 'M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085',
  Cybersecurity: 'M9 12.75L11.25 15 15 9.75M21 12c0 4.556-3.04 8.4-7.2 9.618A11.955 11.955 0 0112 21.75a11.955 11.955 0 01-1.8-.132C6.04 20.4 3 16.556 3 12V6.75a11.985 11.985 0 004.5-1.632 11.985 11.985 0 004.5-4.618 11.985 11.985 0 004.5 4.618 11.985 11.985 0 004.5 1.632V12z',
  'Cloud Computing': 'M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z',
  'AI/ML': 'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z',
  Other: 'M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.653v-.443c0-1.094-.787-2.036-1.872-2.18a48.114 48.114 0 00-3.478-.397m4.6 4.673a2.19 2.19 0 01-1.72.665m-9.16-4.673a48.113 48.113 0 013.478-.397m-3.478.397a2.18 2.18 0 00-1.872 2.18v.443c0 .649.288 1.23.75 1.653m9.16-4.673v-.667a2 2 0 00-2-2h-1.5a2 2 0 00-2 2v.667',
};

const JobCard = ({ job, showStatus, applicationStatus }) => {
  const { user } = useAuth();
  const cardId = useId();
  const matchScore = computeMatchScore(job, user);
  const salary = job.salary;
  const hasSalary = salary && (salary.min || salary.max);

  const isExternal = Boolean(job.source) || !/^[0-9a-fA-F]{24}$/.test(job._id || '');
  const company = job.employer?.company?.name || job.company;
  const companyLogo = job.employer?.company?.logo?.url || job.companyLogo || '';
  const postedAt = job.createdAt || job.postedAt;
  const linkId = isExternal ? `${job.source}:${job.id}` : job._id;
  const iconPath = CATEGORY_ICON[job.category] || CATEGORY_ICON.Other;

  // Unique gradient id per card so multiple cards on one page don't collide
  const gradId = `bloom-${job._id || job.id || cardId}`;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.15 }}
      className="relative bg-ink rounded-3xl p-5 flex flex-col gap-4 h-full overflow-hidden"
    >
      {/* Decorative bloom accent — clipped to the card by overflow-hidden above */}
      <svg
        viewBox="0 0 480 480"
        className="pointer-events-none absolute -bottom-10 -right-10 w-44 h-44 opacity-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF8FB3" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <path
          d="M450 210h-59.2l54.7-22.6a30 30 0 1 0-23-55.4L368 154.5l41.8-41.9a30 30 0 1 0-42.4-42.4L325.4 112l22.7-54.6a30 30 0 1 0-55.4-23L270 89.2V30a30 30 0 1 0-60 0v59.2l-22.7-54.7a30 30 0 1 0-55.4 23l22.6 54.6-41.8-41.8a30 30 0 1 0-42.4 42.4l41.8 41.9-54.7-22.7a30 30 0 1 0-23 55.4L89.3 210H30a30 30 0 1 0 0 60h59.2l-54.7 22.7a30 30 0 1 0 23 55.4l54.6-22.6-41.8 41.8a30 30 0 1 0 42.4 42.4l41.9-41.8-22.7 54.7a30 30 0 1 0 55.4 23l22.7-54.8V450a30 30 0 1 0 60 0v-59.2l22.7 54.7a30 30 0 1 0 55.4-23L325.5 368l41.8 41.8a30 30 0 1 0 42.4-42.4L368 325.4l54.7 22.7a30 30 0 1 0 23-55.4L390.7 270H450a30 30 0 1 0 0-60Z"
          fill={`url(#${gradId})`}
        />
      </svg>

      <Link to={`/jobs/${linkId}`} className="relative z-10 flex flex-1 flex-col gap-3">
        {/* Top row: Job Type, Category, Experience, Salary */}
        <div className="flex flex-wrap items-center gap-2">
          {job.jobType && (
            <span className="text-[11px] text-white/90 bg-white/15 px-2 py-1 rounded-full font-medium">
              {job.jobType}
            </span>
          )}
          {job.category && (
            <span className="text-[11px] text-white/70 bg-white/10 px-2 py-1 rounded-full">
              {job.category}
            </span>
          )}
          {job.experienceLevel && (
            <span className="text-[11px] text-white/70 bg-white/10 px-2 py-1 rounded-full">
              {job.experienceLevel}
            </span>
          )}
          {hasSalary && (
            <span className="text-[11px] text-white font-semibold bg-white/20 px-2 py-1 rounded-full">
              {formatters.salaryRange(salary.min, salary.max, salary.currency)}
            </span>
          )}
        </div>

        {/* Title + company */}
        <div>
          <h3 className="text-base font-medium text-white line-clamp-2">{job.title}</h3>
          <div className="flex items-center gap-1.5 mt-1">
            {companyLogo && (
              <img src={companyLogo} alt={company || ''} className="w-4 h-4 rounded object-cover" />
            )}
            <p className="text-sm text-white/50 truncate">{company || job.category}</p>
          </div>
        </div>

        {/* Category icon + match/status badge */}
        <div className="flex items-start justify-between gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={iconPath} />
            </svg>
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {!showStatus && matchScore !== null && (
              <Badge
                variant={matchScore >= 75 ? 'success' : matchScore >= 50 ? 'primary' : 'default'}
                size="sm"
                title="Your match score"
              >
                {matchScore}% match
              </Badge>
            )}
            {showStatus && applicationStatus && (
              <Badge variant={statusVariant[applicationStatus] || 'default'} size="sm">
                {applicationStatus}
              </Badge>
            )}
          </div>
        </div>

        {/* Location tag */}
        {job.location && (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[11px] text-white/70 bg-white/10 px-2 py-0.5 rounded-full">
              {job.location}
            </span>
            {isExternal && (
              <span className="text-[11px] text-ember bg-ember/10 px-2 py-0.5 rounded-full border border-ember/20 uppercase tracking-wide">
                {job.source}
              </span>
            )}
          </div>
        )}

        {/* Footer: posted time + Apply pill */}
        <div className="flex items-center justify-between pt-2 mt-auto">
          <span className="text-xs text-white/40">{formatters.relativeTime(postedAt)}</span>
          <span className="text-xs font-medium bg-white text-ink px-3.5 py-1.5 rounded-full">
            Apply
          </span>
        </div>
      </Link>
    </motion.div>
  );
};

export default JobCard;