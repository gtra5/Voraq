import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { formatters } from '../../utils/formatters';
import { isExternalJob, jobLink } from '../../utils/jobLink';
import StatusTag from '../ui/StatusTag';
import CompanyMark from './CompanyMark';

const JobCard = ({ job, showStatus, applicationStatus }) => {
  const isExternal = isExternalJob(job);
  const company = job.employer?.company?.name || job.company || job.category || 'voraq';
  const salary = job.salary;
  const hasSalary = salary && (salary.min || salary.max);
  const postedAt = job.createdAt || job.postedAt;
  const description = typeof job.description === 'string'
    ? job.description
    : Array.isArray(job.description) ? job.description.join(' · ') : '';

  return (
    <article className="card group relative flex h-full flex-col p-5 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_10px_28px_-16px_rgb(18_32_59/0.35)]">
      <div className="flex items-start gap-3">
        <CompanyMark name={company} logoUrl={job.employer?.company?.logo?.url} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.8125rem] font-medium text-ink-2">{company}</p>
          <h3 className="mt-0.5 text-base font-semibold leading-snug text-ink">
            <Link to={jobLink(job)} state={isExternal ? { job } : undefined} className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-brand group-hover:text-brand-ink">
              {job.title}
            </Link>
          </h3>
        </div>
      </div>

      {description && <p className="mt-3 line-clamp-2 text-sm text-ink-2">{description}</p>}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.location && <span className="chip max-w-full"><MapPin size={12} aria-hidden="true" /><span className="truncate">{job.location}</span></span>}
        {job.jobType && <span className="chip">{job.jobType}</span>}
        {hasSalary && <span className="chip tabular-nums">{formatters.salaryRange(salary.min, salary.max, salary.currency)}</span>}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-[0.8125rem] text-ink-3">
        {showStatus && applicationStatus ? (
          <StatusTag status={applicationStatus} />
        ) : (
          <>
            <span className="truncate">
              {postedAt ? `Posted ${formatters.relativeTime(postedAt)}` : 'Recently posted'}
              {isExternal && job.source ? ` · via ${job.source}` : ''}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand-ink" aria-hidden="true">
              Apply <ArrowUpRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </>
        )}
      </div>
    </article>
  );
};

export default JobCard;
