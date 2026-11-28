import { useState, useEffect } from 'react';
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserX, ShieldAlert } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Seo from '../../components/Seo';
import EmptyState from '../../components/ui/EmptyState';
import ProfileView from '../../components/profile/ProfileView';
import ResumeActions from '../../components/profile/ResumeActions';
import StatusTag from '../../components/ui/StatusTag';
import { formatters } from '../../utils/formatters';
import BackLink from '../../components/ui/BackLink';
import { getUserById } from '../../services/userService';

const CandidateProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  // Arriving from a job's applicant list carries that application along.
  const application = useLocation().state?.application;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    Promise.resolve()
      .then(() => { setLoading(true); setError(''); setAccessDenied(false); return getUserById(userId); })
      .then(setProfile)
      .catch((err) => {
        if (err.response?.status === 403) {
          setAccessDenied(true);
          setError('You do not have permission to view this profile.');
        } else {
          setError('This profile could not be found.');
        }
      })
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return (
    <DashboardLayout>
      <div className="flex flex-col gap-5" aria-label="Loading profile">
        <div className="skeleton h-5 w-20" />
        <div className="flex items-center gap-6"><div className="skeleton size-24 rounded-full" /><div className="flex-1"><div className="skeleton h-9 w-1/3" /><div className="skeleton mt-3 h-4 w-1/4" /></div></div>
        <div className="skeleton mt-6 h-40" />
      </div>
    </DashboardLayout>
  );

  if (accessDenied) return (
    <DashboardLayout>
      <div>
        <EmptyState
          icon={ShieldAlert}
          title="Access denied"
          description="You do not have permission to view this profile. Candidate profiles are only visible to employers."
          action={<Button variant="secondary" size="sm" onClick={() => navigate(-1)}><ArrowLeft aria-hidden="true" /> Go back</Button>}
        />
      </div>
    </DashboardLayout>
  );

  if (error || !profile) return (
    <DashboardLayout>
      <div>
        <EmptyState
          icon={UserX}
          title="Profile not found"
          description="This candidate may have deleted their account or the link is wrong."
          action={<Button variant="secondary" size="sm" onClick={() => navigate(-1)}><ArrowLeft aria-hidden="true" /> Go back</Button>}
        />
      </div>
    </DashboardLayout>
  );

  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'User';
  const isOwnProfile = false;
  const canReport = true;

  return (
    <DashboardLayout>
      <Seo title={`${fullName} — Profile`} description={profile.profile?.headline || `View ${fullName}'s profile on Voraq.`} />
      <BackLink onClick={() => navigate(-1)} />
      <ProfileView
        profile={{ ...profile, _id: profile._id || userId }}
        isOwnProfile={isOwnProfile}
        canReport={canReport}
        onMessage={isOwnProfile ? undefined : () => navigate(`/chat?userId=${userId}`)}
        lead={application && (
          <div className="board">
            <div className="tile p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <p className="text-[0.9375rem] text-ink-2">
                  Applied for <Link to={`/jobs/${application.job?._id}/applicants`} className="font-semibold text-ink underline-offset-4 hover:underline">{application.job?.title || 'this role'}</Link>
                </p>
                <p className="flex items-center gap-3 text-[0.8125rem] text-ink-3">
                  <StatusTag plain status={application.status} />
                  <span>{formatters.relativeTime(application.appliedAt)}</span>
                </p>
              </div>
              {application.coverLetter && (
                <p className="mt-4 max-w-[68ch] border-t border-line pt-4 text-sm leading-relaxed whitespace-pre-line text-ink-2">{application.coverLetter}</p>
              )}
              {application.id && (application.resumeSnapshot?.url || application.applicant?.profile?.resume?.url) && (
                <ResumeActions applicationId={application.id} name="this candidate" className="mt-4 border-t border-line pt-4" />
              )}
            </div>
          </div>
        )}
        emptyText="This candidate hasn't added skills or professions yet."
      />
    </DashboardLayout>
  );
};

export default CandidateProfile;
