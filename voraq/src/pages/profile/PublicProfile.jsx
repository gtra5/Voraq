import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserX } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Seo from '../../components/Seo';
import EmptyState from '../../components/ui/EmptyState';
import ProfileView from '../../components/profile/ProfileView';
import BackLink from '../../components/ui/BackLink';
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
        <div className="flex items-center gap-6"><div className="skeleton size-24 rounded-full" /><div className="flex-1"><div className="skeleton h-9 w-1/3" /><div className="skeleton mt-3 h-4 w-1/4" /></div></div>
        <div className="skeleton mt-6 h-40" />
      </div>
    </DashboardLayout>
  );

  if (error || !profile) return (
    <DashboardLayout>
      <div>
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
  const isOwnProfile = viewer?._id === userId || viewer?.id === userId;
  const canReport = viewer?.role === 'jobseeker' || viewer?.role === 'employer';

  return (
    <DashboardLayout>
      <Seo title={`${fullName} — Profile`} description={profile.profile?.headline || `View ${fullName}'s profile on Voraq.`} />
      <BackLink onClick={() => navigate(-1)} />
      <ProfileView
        profile={{ ...profile, _id: profile._id || userId }}
        isOwnProfile={isOwnProfile}
        canReport={canReport}
        onMessage={isOwnProfile ? undefined : () => navigate(`/chat?userId=${userId}`)}
        emptyText="This person hasn't added skills or professions yet."
      />
    </DashboardLayout>
  );
};

export default PublicProfile;
