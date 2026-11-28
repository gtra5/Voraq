import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatters } from '../../utils/formatters';
import { isExternalJob, jobLink } from '../../utils/jobLink';
import CompanyMark from './CompanyMark';

// One job in a discovery list: what it is, who it's with, what it pays, and
// enough of the description to decide whether to open it. The whole row is
// the link target; `match` adds the skill-match score when one was computed.
const JobListItem = ({ job, match, compact = false }) => {
  const isExternal = isExternalJob(job);
  const company = job.employer?.company?.name || job.company || job.category || 'voraq';
  const salary = job.salary;
  const hasSalary = salary && (salary.min || salary.max);
  const postedAt = job.createdAt || job.postedAt;
  const description = typeof job.description === 'string'
    ? job.description
    : Array.isArray(job.description) ? job.description.join(' · ') : '';
  const meta = [company, job.location, job.jobType, !compact && job.experienceLevel].filter(Boolean);

  return (
    <article className={`group row-link items-start gap-4 ${compact ? 'py-4' : 'py-5'}`}>
      <CompanyMark name={company} logoUrl={job.employer?.company?.logo?.url} size={compact ? 'sm' : 'md'} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-4">
          <h3 className={`min-w-0 font-semibold leading-snug text-ink ${compact ? 'text-[0.9375rem]' : 'text-base'}`}>
            <Link
              to={jobLink(job)}
              state={isExternal ? { job } : undefined}
              className="outline-none after:absolute after:inset-y-0 after:-inset-x-3 after:rounded-[0.875rem] focus-visible:after:outline-2 focus-visible:after:outline-brand"
            >
              {job.title}
            </Link>
          </h3>
          {hasSalary && !compact && (
            <p className="hidden shrink-0 text-sm font-medium text-ink tabular-nums sm:block">{formatters.salaryRange(salary.min, salary.max, salary.currency)}</p>
          )}
        </div>
        <p className="mt-0.5 truncate text-[0.8125rem] text-ink-2">{meta.join(' · ')}</p>
        {description && !compact && <p className="mt-2 line-clamp-2 max-w-[68ch] text-sm leading-relaxed text-ink-3">{description}</p>}
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-ink-3">
          {match != null && <span className="font-semibold text-brand-ink tabular-nums">{match}% match</span>}
          {hasSalary && <span className={`font-medium text-ink tabular-nums ${compact ? '' : 'sm:hidden'}`}>{formatters.salaryRange(salary.min, salary.max, salary.currency)}</span>}
          <span>{postedAt ? `Posted ${formatters.relativeTime(postedAt)}` : 'Recently posted'}{isExternal && job.source ? ` · via ${job.source}` : ''}</span>
        </p>
      </div>
      <ArrowRight size={18} strokeWidth={1.8} className="mt-0.5 hidden shrink-0 text-ink-3 transition-[color,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-brand-ink sm:block" aria-hidden="true" />
    </article>
  );
};

export default JobListItem;
