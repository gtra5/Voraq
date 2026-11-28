import { useState, useEffect } from 'react';
import { getCategories } from '../../services/jobService';
import { Filter } from 'lucide-react';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Hybrid'];

// Static fallback — mirrors the schema enum exactly.
// Used when the DB returns no categories yet (fresh install / empty jobs table).
// Also kept separately in EmployerDashboard for the "post a job" form.
const CATEGORIES_FALLBACK = [
  'Web Development', 'Mobile Development', 'UI/UX Design', 'Data Science',
  'DevOps', 'Cybersecurity', 'Cloud Computing', 'AI/ML', 'Other',
];

const EXPERIENCE = ['Entry Level', 'Intermediate', 'Expert', 'Director'];

const JobFilters = ({ filters, onChange, onReset }) => {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState(CATEGORIES_FALLBACK);

  useEffect(() => {
    getCategories()
      .then((fetched) => {
        // Use live data only if the backend returned at least one category
        if (Array.isArray(fetched) && fetched.length > 0) {
          setCategories(fetched);
        }
        // Otherwise the fallback stays in place — no-op
      })
      .catch(() => {
        // Network error or backend down — silently keep the fallback
      });
  }, []);

  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="space-y-3">
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="md:hidden flex items-center gap-2 text-sm font-medium text-ink border border-hairline rounded-lg px-3 py-2 bg-white"
        aria-expanded={open}
      >
        <Filter className="w-4 h-4" />
        Filters
      </button>

      <div className={`${open ? 'block' : 'hidden'} md:block space-y-5`}>
        {/* Job Type */}
        <div>
          <p className="text-xs font-medium text-ink/50 uppercase tracking-wide mb-2">Job Type</p>
          <div className="flex flex-wrap gap-1.5">
            {JOB_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => set('jobType', filters.jobType === t ? '' : t)}
                className={`text-xs px-2.5 py-1 rounded border transition-colors ${
                  filters.jobType === t
                    ? 'bg-cobalt text-white border-cobalt'
                    : 'bg-white text-ink/70 border-hairline hover:border-cobalt/40'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div>
          <p className="text-xs font-medium text-ink/50 uppercase tracking-wide mb-2">Category</p>
          <select
            value={filters.category || ''}
            onChange={(e) => set('category', e.target.value)}
            className="w-full text-sm border border-hairline rounded-lg px-3 py-2 bg-white text-ink focus:outline-none focus:border-cobalt"
          >
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Experience Level */}
        <div>
          <p className="text-xs font-medium text-ink/50 uppercase tracking-wide mb-2">Experience</p>
          <div className="flex flex-wrap gap-1.5">
            {EXPERIENCE.map((e) => (
              <button
                key={e}
                onClick={() => set('experienceLevel', filters.experienceLevel === e ? '' : e)}
                className={`text-xs px-2.5 py-1 rounded border transition-colors ${
                  filters.experienceLevel === e
                    ? 'bg-cobalt text-white border-cobalt'
                    : 'bg-white text-ink/70 border-hairline hover:border-cobalt/40'
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Salary */}
        <div>
          <p className="text-xs font-medium text-ink/50 uppercase tracking-wide mb-2">Salary (USD)</p>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.minSalary || ''}
              onChange={(e) => set('minSalary', e.target.value)}
              className="w-1/2 text-sm border border-hairline rounded-lg px-3 py-2 bg-white text-ink focus:outline-none focus:border-cobalt"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.maxSalary || ''}
              onChange={(e) => set('maxSalary', e.target.value)}
              className="w-1/2 text-sm border border-hairline rounded-lg px-3 py-2 bg-white text-ink focus:outline-none focus:border-cobalt"
            />
          </div>
        </div>

        {/* Remote */}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.remote === 'true'}
            onChange={(e) => set('remote', e.target.checked ? 'true' : '')}
            className="w-4 h-4 accent-cobalt rounded"
          />
          <span className="text-sm text-ink/80">Remote / Hybrid only</span>
        </label>

        <button
          onClick={onReset}
          className="text-xs text-ink/40 hover:text-ink transition-colors underline"
        >
          Clear all filters
        </button>
      </div>
    </div>
  );
};

export default JobFilters;
