import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe, Briefcase, CheckCircle, ExternalLink, MessageSquare, UserX, Link as LinkIcon } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Seo from '../../components/Seo';
import Panel from '../../components/ui/Panel';
import EmptyState from '../../components/ui/EmptyState';
import CompanyMark from '../../components/jobs/CompanyMark';
import ReportButton from '../../components/report/ReportButton';
import { buttonClasses } from '../../components/ui/buttonStyles';
import { getPublicProfile } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';

const PublicProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: viewer } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.resolve()
      .then(() => { setLoading(true); setError(''); return getPublicProfile(userId); })
      .then(setProfile)
      .catch(() => setError('This profile could not be found.'))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return (
    <DashboardLayout>
      <div className="flex flex-col gap-5" aria-label="Loading profile">
        <div className="skeleton h-5 w-20" />
        <div className="skeleton h-48 rounded-3xl" />
        <div className="skeleton h-32 rounded-3xl" />
      </div>
    </DashboardLayout>
  );

  if (error || !profile) return (
    <DashboardLayout>
      <div className="card">
        <EmptyState
          icon={UserX}
          title="Profile not found"
          description="This user may have deleted their account or the link is wrong."
          action={<Button variant="secondary" size="sm" onClick={() => navigate(-1)}><ArrowLeft aria-hidden="true" /> Go back</Button>}
        />
      </div>
    </DashboardLayout>
  );

  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'User';
  const isJobSeeker = profile.role === 'jobseeker';
  const isEmployer = profile.role === 'employer';
  const isOwnProfile = viewer?._id === userId || viewer?.id === userId;
  const verifiedSkills = profile.profile?.verifiedSkills || [];
  const passedSkills = verifiedSkills.filter((v) => v.passed);
  const failedSkills = verifiedSkills.filter((v) => !v.passed);
  const skills = profile.profile?.skills || [];
  const professions = profile.professions || [];
  const preferredTypes = profile.profile?.preferredJobTypes || [];
  const hasLinks = profile.profile?.portfolioUrl || profile.profile?.linkedinUrl || profile.profile?.githubUrl;
  const linkClass = buttonClasses({ variant: 'secondary', size: 'sm' });

  return (
    <DashboardLayout>
      <Seo title={`${fullName} — Profile`} description={profile.profile?.headline || `View ${fullName}'s profile on Voraq.`} />

      <button type="button" onClick={() => navigate(-1)} className="mb-5 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-ink-2 hover:text-ink">
        <ArrowLeft size={15} aria-hidden="true" /> Back
      </button>

      <div className="flex max-w-4xl flex-col gap-6">
        <header className="card p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {profile.avatar ? (
              <img src={profile.avatar} alt={fullName} className="size-20 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-brand-soft text-2xl font-semibold text-brand-ink" aria-hidden="true">{(fullName[0] || '?').toUpperCase()}</span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h1 className="text-[1.5rem] leading-tight tracking-[-0.02em] text-ink sm:text-[1.75rem]">{fullName}</h1>
                {isOwnProfile && <span className="chip bg-brand-soft text-brand-ink">You</span>}
              </div>
              {profile.profile?.headline && <p className="mt-1.5 text-[0.9375rem] text-ink-2">{profile.profile.headline}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip"><Briefcase size={12} aria-hidden="true" /> {isJobSeeker ? 'Job Seeker' : isEmployer ? 'Employer' : 'User'}</span>
                {professions.map((p) => <span key={p} className="chip">{p}</span>)}
              </div>
            </div>
            {!isOwnProfile && (
              <div className="flex items-center gap-1 self-start">
                <Button size="sm" onClick={() => navigate(`/chat?userId=${userId}`)}>
                  <MessageSquare aria-hidden="true" /> Message
                </Button>
                {(viewer?.role === 'jobseeker' || viewer?.role === 'employer') && (
                  <ReportButton reportedUser={{ id: userId, name: fullName }} />
                )}
              </div>
            )}
          </div>

          {hasLinks && (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-6">
              {profile.profile?.portfolioUrl && <a href={profile.profile.portfolioUrl} target="_blank" rel="noopener noreferrer" className={linkClass}><Globe aria-hidden="true" /> Portfolio <ExternalLink className="!size-3.5 text-ink-3" aria-hidden="true" /></a>}
              {profile.profile?.linkedinUrl && <a href={profile.profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className={linkClass}><LinkIcon aria-hidden="true" /> LinkedIn <ExternalLink className="!size-3.5 text-ink-3" aria-hidden="true" /></a>}
              {profile.profile?.githubUrl && <a href={profile.profile.githubUrl} target="_blank" rel="noopener noreferrer" className={linkClass}><LinkIcon aria-hidden="true" /> GitHub <ExternalLink className="!size-3.5 text-ink-3" aria-hidden="true" /></a>}
            </div>
          )}
        </header>

        {isEmployer && profile.company?.name && (
          <section className="card flex items-center gap-4 p-6">
            <CompanyMark name={profile.company.name} logoUrl={profile.company.logo?.url} size="lg" />
            <div className="min-w-0">
              <p className="font-semibold text-ink">{profile.company.name}</p>
              {profile.company.industry && <p className="text-sm text-ink-2">{profile.company.industry}</p>}
              {profile.company.website && (
                <a href={profile.company.website} target="_blank" rel="noopener noreferrer" className="link mt-1 max-w-full text-sm">
                  <Globe size={13} aria-hidden="true" /> <span className="truncate">{profile.company.website}</span>
                </a>
              )}
            </div>
          </section>
        )}

        {isJobSeeker && skills.length > 0 && (
          <Panel title="Skills">
            <div className="flex flex-wrap gap-2">{skills.map((skill) => <span key={skill} className="chip">{skill}</span>)}</div>
          </Panel>
        )}

        {isJobSeeker && passedSkills.length > 0 && (
          <Panel title="Verified skills" description="These skills were verified through Voraq's skill assessments.">
            <div className="flex flex-wrap gap-2">
              {passedSkills.map((v) => (
                <span key={v.skill} className="chip bg-success-soft text-success"><CheckCircle size={12} aria-hidden="true" /> {v.skill} · <span className="tabular-nums">{v.score}%</span></span>
              ))}
              {failedSkills.map((v) => (
                <span key={v.skill} className="chip">{v.skill} · <span className="tabular-nums">{v.score}%</span></span>
              ))}
            </div>
          </Panel>
        )}

        {isJobSeeker && preferredTypes.length > 0 && (
          <Panel title="Open to">
            <div className="flex flex-wrap gap-2">{preferredTypes.map((t) => <span key={t} className="chip bg-brand-soft text-brand-ink">{t}</span>)}</div>
          </Panel>
        )}

        {isJobSeeker && skills.length === 0 && professions.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line-strong px-5 py-6 text-center text-sm text-ink-3">This user hasn't filled out their profile yet.</p>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PublicProfile;
