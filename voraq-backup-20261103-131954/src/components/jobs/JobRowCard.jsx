import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { formatters } from '../../utils/formatters';
import { isExternalJob, jobLink } from '../../utils/jobLink';
import CompanyMark from './CompanyMark';

// Compact job row for lists inside a panel (dashboard recommendations).
const JobRowCard = ({ job }) => {
  const isExternal = isExternalJob(job);
  const company = job.employer?.company?.name || job.company || job.category || 'voraq';
  const salary = job.salary;
  const hasSalary = salary && (salary.min || salary.max);
  const postedAt = job.createdAt || job.postedAt;

  return (
    <div className="group relative flex items-center gap-4 px-5 py-4 transition-colors hover:bg-sunken/60 sm:px-6">
      <CompanyMark name={company} logoUrl={job.employer?.company?.logo?.url} />
      <div className="min-w-0 flex-1">
        <Link to={jobLink(job)} state={isExternal ? { job } : undefined} className="block truncate text-[0.9375rem] font-semibold text-ink outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand group-hover:text-brand-ink">
          {job.title}
        </Link>
        <p className="mt-0.5 truncate text-[0.8125rem] text-ink-2">
          {[company, job.location, job.jobType].filter(Boolean).join(' · ')}
        </p>
      </div>
      <div className="hidden shrink-0 text-right text-[0.8125rem] sm:block">
        {hasSalary && <p className="font-medium text-ink tabular-nums">{formatters.salaryRange(salary.min, salary.max, salary.currency)}</p>}
        {postedAt && <p className="text-ink-3">{formatters.relativeTime(postedAt)}</p>}
      </div>
      <ChevronRight size={18} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </div>
  );
};

export default JobRowCard;
