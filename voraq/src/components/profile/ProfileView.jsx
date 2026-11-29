import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageSquare, Pencil } from 'lucide-react';
import { buttonClasses } from '../ui/buttonStyles';
import Button from '../ui/Button';
import Section from '../ui/Section';
import CompanyMark from '../jobs/CompanyMark';
import ReportButton from '../report/ReportButton';
import { resolveFileUrl } from '../../utils/fileUrl';

const ROLE_LABEL = { jobseeker: 'Job seeker', employer: 'Employer' };
const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; } };

// A person's profile as a readable page rather than a stack of cards: who
// they are up top, what they bring in the main column, ways to reach or
// verify them in the side column. Shared by the public and candidate views.
const ProfileView = ({ profile, isOwnProfile = false, canReport = false, onMessage, emptyText, lead = null }) => {
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'User';
  const isJobSeeker = profile.role === 'jobseeker';
  const p = profile.profile || {};
  const skills = p.skills || [];
  const professions = profile.professions || [];
  const preferredTypes = p.preferredJobTypes || [];
  const links = [
    p.portfolioUrl && { label: 'Portfolio', url: p.portfolioUrl },
    p.linkedinUrl && { label: 'LinkedIn', url: p.linkedinUrl },
    p.githubUrl && { label: 'GitHub', url: p.githubUrl },
  ].filter(Boolean);
  const company = profile.role === 'employer' ? profile.company : null;
  const empty = isJobSeeker && skills.length === 0 && professions.length === 0;

  return (
    <>
      <header className="flex flex-col gap-6 border-b border-line-strong pb-8 sm:flex-row sm:items-center">
        {profile.avatar ? (
          <img src={resolveFileUrl(profile.avatar)} alt="" className="size-20 shrink-0 rounded-full object-cover sm:size-24" />
        ) : (
          <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-brand font-display text-[1.75rem] text-on-brand dark:bg-brand-soft dark:text-brand-ink sm:size-24 sm:text-[2rem]" aria-hidden="true">
            {(fullName[0] || '?').toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.75rem] leading-[1.1] tracking-[-0.035em] text-ink sm:text-[2.25rem]">
            {fullName}
            {isOwnProfile && <span className="chip bg-brand-soft font-sans text-brand-ink">This is you</span>}
          </h1>
          {p.headline && <p className="mt-2 text-[1.0625rem] text-ink-2">{p.headline}</p>}
          <p className="mt-2 text-[0.8125rem] text-ink-3">
            {[ROLE_LABEL[profile.role], professions.join(', ')].filter(Boolean).join(' · ')}
          </p>
        </div>
        {isOwnProfile && (
          <Link to="/profile/settings" className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'shrink-0 self-start sm:self-auto' })}>
            <Pencil aria-hidden="true" /> Edit profile
          </Link>
        )}
        {!isOwnProfile && (onMessage || canReport) && (
          <div className="flex shrink-0 items-center gap-1">
            {onMessage && <Button size="sm" onClick={onMessage}><MessageSquare aria-hidden="true" /> Message</Button>}
            {canReport && <ReportButton reportedUser={{ id: profile._id || profile.id, name: fullName }} />}
          </div>
        )}
      </header>

      <div className="mt-10 grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-12">
          {lead}
          {empty && (
            <p className="rounded-xl border-[1.5px] border-dashed border-line-strong px-6 py-8 text-center text-sm text-ink-3">
              {emptyText || "This profile is still coming together. Nothing's been added yet."}
            </p>
          )}

          {skills.length > 0 && (
            <Section title="Skills" count={skills.length}>
              <div className="flex flex-wrap gap-2 pt-4">{skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </Section>
          )}

          {company?.description && (
            <Section title={`About ${company.name || 'the company'}`}>
              <p className="max-w-[68ch] pt-4 text-[0.9375rem] leading-[1.7] whitespace-pre-line text-ink-2">{company.description}</p>
            </Section>
          )}
        </div>

        {(links.length > 0 || preferredTypes.length > 0 || company?.name) && (
          <aside className="flex min-w-0 flex-col gap-10">
            {company?.name && (
              <Section title="Company">
                <div className="flex items-center gap-3.5 pt-4">
                  <CompanyMark name={company.name} logoUrl={company.logo?.url} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{company.name}</p>
                    <p className="truncate text-[0.8125rem] text-ink-3">{[company.industry, company.companySize && `${company.companySize} people`].filter(Boolean).join(' · ')}</p>
                  </div>
                </div>
                {company.website && (
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="link mt-3 max-w-full text-sm">
                    <span className="truncate">{hostOf(company.website)}</span> <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
              </Section>
            )}

            {preferredTypes.length > 0 && (
              <Section title="Open to">
                <div className="flex flex-wrap gap-2 pt-4">{preferredTypes.map((t) => <span key={t} className="chip bg-brand-soft text-brand-ink">{t}</span>)}</div>
              </Section>
            )}

            {links.length > 0 && (
              <Section title="Links">
                <ul className="divide-y divide-line">
                  {links.map((l) => (
                    <li key={l.label}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="group row-link justify-between gap-3 py-3">
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-ink">{l.label}</span>
                          <span className="block truncate text-[0.8125rem] text-ink-3">{hostOf(l.url)}</span>
                        </span>
                        <ArrowUpRight size={16} className="shrink-0 text-ink-3 transition-colors group-hover:text-brand-ink" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </aside>
        )}
      </div>
    </>
  );
};

export default ProfileView;
