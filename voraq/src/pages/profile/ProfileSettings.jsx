import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, Check, FileText, Loader2, Upload } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import MultiSelect from '../../components/ui/MultiSelect';
import PhoneInput from 'react-phone-number-input';
// Bundled SVG flags, so the field never depends on a third-party image CDN.
import flags from 'react-phone-number-input/flags';
import 'react-phone-number-input/style.css';
import FormSection from '../../components/ui/FormSection';
import ProfileAssembly from '../../components/dashboard/ProfileAssembly';
import { profileStrength } from '../../utils/profileStrength';
import { buttonClasses } from '../../components/ui/buttonStyles';
import PageHeader from '../../components/ui/PageHeader';
import Notice from '../../components/ui/Notice';
import { updateProfile, updateJobSeekerProfile, updateEmployerProfile, uploadAvatar, uploadResume, uploadCompanyLogo, updateProfessions, getMyResumeLink } from '../../services/userService';
import { openFileLink } from '../../utils/openFile';
import { getProfessions } from '../../services/jobService';
import { getMe } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { useSkillsStore } from '../../stores/skillsStore';
import { resolveFileUrl } from '../../utils/fileUrl';

const PREFERRED_JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Remote', 'Hybrid'];
const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

const ProfileSettings = () => {
  const { user, setAuthUser } = useAuth();
  const skillsList = useSkillsStore((s) => s.skills);
  const loadSkills = useSkillsStore((s) => s.load);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [professionList, setProfessionList] = useState([]);
  const [professions, setProfessions] = useState([]);
  const [uploading, setUploading] = useState('');
  const [resumeNote, setResumeNote] = useState('');
  const [jsResume, setJsResume] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [basic, setBasic] = useState({ firstName: '', lastName: '', phone: '' });
  const [js, setJs] = useState({ headline: '', skills: [], portfolioUrl: '', linkedinUrl: '', githubUrl: '', preferredJobTypes: [] });
  const [emp, setEmp] = useState({ name: '', industry: '', website: '', description: '', companySize: '', foundedYear: '' });

  useEffect(() => {
    getProfessions().then((list) => setProfessionList(list.map((p) => p.name))).catch(() => {});
    loadSkills();
  }, [loadSkills]);

  useEffect(() => {
    if (!user) return;
    // Hydrate the form from the signed-in user (deferred like the other loaders).
    Promise.resolve().then(() => {
      setBasic({ firstName: user.firstName || '', lastName: user.lastName || '', phone: user.phone || '' });
      setAvatarUrl(user.avatar || '');
      setProfessions(user.professions || []);
      setJsResume(user.profile?.resume?.url ? { url: user.profile.resume.url } : null);
      setLogoUrl(user.company?.logo?.url || '');
      if (user.role === 'jobseeker' && user.profile) {
        setJs({ headline: user.profile.headline || '', skills: user.profile.skills || [], portfolioUrl: user.profile.portfolioUrl || '', linkedinUrl: user.profile.linkedinUrl || '', githubUrl: user.profile.githubUrl || '', preferredJobTypes: user.profile.preferredJobTypes || [] });
      }
      if (user.role === 'employer' && user.company) {
        setEmp({ name: user.company.name || '', industry: user.company.industry || '', website: user.company.website || '', description: user.company.description || '', companySize: user.company.companySize || '', foundedYear: user.company.foundedYear || '' });
      }
    });
  }, [user]);

  const clearMessages = () => { setError(''); setSuccess(''); };

  const save = async (e) => {
    e.preventDefault(); setSaving(true); clearMessages();
    let savedProfessions = null;
    try {
      await updateProfile({ firstName: basic.firstName, lastName: basic.lastName, phone: basic.phone || undefined });
      if (user.role === 'jobseeker') {
        await updateJobSeekerProfile({ headline: js.headline || undefined, skills: js.skills, portfolioUrl: js.portfolioUrl || undefined, linkedinUrl: js.linkedinUrl || undefined, githubUrl: js.githubUrl || undefined, preferredJobTypes: js.preferredJobTypes });
        savedProfessions = await updateProfessions(professions);
      } else if (user.role === 'employer') {
        await updateEmployerProfile({ name: emp.name || undefined, industry: emp.industry || undefined, website: emp.website || undefined, description: emp.description || undefined, companySize: emp.companySize || undefined, foundedYear: emp.foundedYear ? Number(emp.foundedYear) : undefined });
      }
      const fresh = await getMe();
      setAuthUser(savedProfessions ? { ...fresh, professions: savedProfessions } : fresh);
      setSuccess('Profile saved successfully.');
    } catch (err) { setError(err.response?.data?.message || 'Failed to save profile.'); }
    finally { setSaving(false); }
  };

  const toggleJobType = (t) => setJs((f) => ({ ...f, preferredJobTypes: f.preferredJobTypes.includes(t) ? f.preferredJobTypes.filter((x) => x !== t) : [...f.preferredJobTypes, t] }));

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    clearMessages(); setUploading('avatar');
    try { const { user: fresh } = await uploadAvatar(file); setAvatarUrl(fresh.avatar); setAuthUser(fresh); setSuccess('Profile photo updated.'); }
    catch (err) { setError(err.response?.data?.message || 'Failed to upload photo.'); }
    finally { setUploading(''); } e.target.value = '';
  };

  // The résumé bucket is private, so the link is fetched from the server when you click.
  const handleViewResume = async () => {
    clearMessages();
    try { await openFileLink(() => getMyResumeLink()); }
    catch (err) { setError(err.response?.data?.message || 'Could not open your résumé.'); }
  };

  const handleResume = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    clearMessages(); setResumeNote(''); setUploading('resume');
    try { const { resume } = await uploadResume(file); const fresh = await getMe(); setAuthUser(fresh); setJsResume({ url: resume.url }); setResumeNote('Uploaded successfully.'); setSuccess('Resume updated.'); }
    catch (err) { setError(err.response?.data?.message || 'Failed to upload resume.'); }
    finally { setUploading(''); } e.target.value = '';
  };

  const handleLogo = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    clearMessages(); setUploading('logo');
    try { const { logo } = await uploadCompanyLogo(file); const fresh = await getMe(); setAuthUser(fresh); setLogoUrl(logo?.url || fresh.company?.logo?.url || ''); setSuccess('Company logo updated.'); }
    catch (err) { setError(err.response?.data?.message || 'Failed to upload logo.'); }
    finally { setUploading(''); } e.target.value = '';
  };

  const uploadLabel = 'relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink-3 hover:bg-sunken has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand';
  const isJobSeeker = user?.role === 'jobseeker';
  const isEmployer = user?.role === 'employer';
  const userId = user?._id || user?.id;
  // Progress reflects what's saved, so it updates after "Save changes".
  const strength = profileStrength(user);

  return (
    <DashboardLayout>
      <PageHeader
        title="Profile settings"
        description={isEmployer ? 'How your company appears to candidates.' : 'Keep your profile current to get better matches.'}
        actions={userId && <Link to={`/profile/${userId}`} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>View public profile <ArrowUpRight aria-hidden="true" /></Link>}
      />

      {isJobSeeker && (
        <div className="board mb-10 max-w-5xl">
          <div className="tile flex flex-col gap-5 brand-piece p-5 sm:flex-row sm:items-center sm:gap-8 sm:p-6">
            <ProfileAssembly done={strength.done} total={strength.total} className="max-w-[15rem] shrink-0" />
            <div className="min-w-0">
              <p className="text-[0.9375rem] font-semibold">
                <span className="font-display tabular-nums">{strength.percent}%</span> complete
              </p>
              <p className="mt-1 text-sm text-current/80">
                {strength.missing.length
                  ? `Still to do: ${strength.missing.map((m) => m.label.toLowerCase()).join(', ')}.`
                  : 'Every piece is in place.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={save} className="max-w-5xl">
        <FormSection title="About you" description="Your name and photo appear on applications and in messages.">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img src={resolveFileUrl(avatarUrl)} alt="Your profile photo" className="size-16 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand font-display text-xl text-on-brand dark:bg-brand-soft dark:text-brand-ink" aria-hidden="true">{(basic.firstName?.[0] || '?').toUpperCase()}</span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">Profile photo</p>
              <p className="text-[0.8125rem] text-ink-3">JPG, PNG or WebP, up to 2 MB</p>
            </div>
            <label className={uploadLabel}>
              {uploading === 'avatar' ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Camera size={15} aria-hidden="true" />}
              {uploading === 'avatar' ? 'Uploading…' : avatarUrl ? 'Change' : 'Upload'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatar} className="sr-only" disabled={uploading === 'avatar'} />
            </label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="First name" value={basic.firstName} onChange={(e) => setBasic((b) => ({ ...b, firstName: e.target.value }))} placeholder="Jane" autoComplete="given-name" required />
            <Input label="Last name" value={basic.lastName} onChange={(e) => setBasic((b) => ({ ...b, lastName: e.target.value }))} placeholder="Doe" autoComplete="family-name" required />
          </div>
          <div>
            <label htmlFor="phone" className="field-label">Phone number</label>
            <PhoneInput id="phone" flags={flags} international defaultCountry="NG" value={basic.phone || ''} onChange={(value) => setBasic((b) => ({ ...b, phone: value || '' }))} className="field phone-field" autoComplete="tel" />
            <p className="field-hint">Any country. Include the country code.</p>
          </div>
        </FormSection>

        {isJobSeeker && (
          <FormSection title="Professional profile" description="We use your professions and skills to match you to roles.">
            <Input label="Headline" value={js.headline} onChange={(e) => setJs((f) => ({ ...f, headline: e.target.value }))} placeholder="e.g. Senior Frontend Engineer" helperText="One line employers see first." />
            <div>
              <MultiSelect label="Professions" options={professionList} selected={professions} onChange={setProfessions} placeholder="Select the fields you work in…" />
              <p className="field-hint">These personalise your job feed.</p>
            </div>
            <div>
              <MultiSelect label="Skills" options={skillsList} selected={js.skills} onChange={(skills) => setJs((f) => ({ ...f, skills }))} placeholder="Search and add skills…" allowCustom />
              <p className="field-hint">Pick from the list or type your own.</p>
            </div>
            <div>
              <p id="job-types-label" className="field-label">Open to</p>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="job-types-label">
                {PREFERRED_JOB_TYPES.map((t) => {
                  const on = js.preferredJobTypes.includes(t);
                  return (
                    <button
                      type="button"
                      key={t}
                      aria-pressed={on}
                      onClick={() => toggleJobType(t)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors ${
                        on ? 'border-ink bg-ink text-paper' : 'border-line-strong text-ink-2 hover:border-ink-3 hover:text-ink'
                      }`}
                    >
                      {on && <Check size={14} aria-hidden="true" />}{t}
                    </button>
                  );
                })}
              </div>
            </div>
          </FormSection>
        )}

        {isJobSeeker && (
          <FormSection title="Résumé & links" description="Give employers somewhere to see your work.">
            <div className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-dashed border-line-strong text-ink-3"><FileText size={19} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">Résumé</p>
                {jsResume
                  ? <button type="button" onClick={handleViewResume} className="link text-[0.8125rem]">View current résumé</button>
                  : <p className="text-[0.8125rem] text-ink-3">PDF, DOC or DOCX, up to 5 MB</p>}
                {resumeNote && <p className="text-[0.8125rem] font-medium text-success">{resumeNote}</p>}
              </div>
              <label className={uploadLabel}>
                {uploading === 'resume' ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Upload size={15} aria-hidden="true" />}
                {uploading === 'resume' ? 'Uploading…' : jsResume ? 'Replace' : 'Upload'}
                <input type="file" accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleResume} className="sr-only" disabled={uploading === 'resume'} />
              </label>
            </div>
            <Input label="Portfolio" type="url" value={js.portfolioUrl} onChange={(e) => setJs((f) => ({ ...f, portfolioUrl: e.target.value }))} placeholder="https://yourportfolio.com" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="LinkedIn" type="url" value={js.linkedinUrl} onChange={(e) => setJs((f) => ({ ...f, linkedinUrl: e.target.value }))} placeholder="https://linkedin.com/in/you" />
              <Input label="GitHub" type="url" value={js.githubUrl} onChange={(e) => setJs((f) => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/you" />
            </div>
          </FormSection>
        )}

        {isEmployer && (
          <FormSection title="Company" description="Shown on every job you post and on your public profile.">
            <div className="flex items-center gap-4">
              {logoUrl ? (
                <img src={resolveFileUrl(logoUrl)} alt="Company logo" className="size-16 shrink-0 rounded-xl border border-line bg-surface object-contain" />
              ) : (
                <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-xl text-paper" aria-hidden="true">{(emp.name?.[0] || '?').toUpperCase()}</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">Company logo</p>
                <p className="text-[0.8125rem] text-ink-3">JPG, PNG or WebP, up to 2 MB</p>
              </div>
              <label className={uploadLabel}>
                {uploading === 'logo' ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Camera size={15} aria-hidden="true" />}
                {uploading === 'logo' ? 'Uploading…' : logoUrl ? 'Change' : 'Upload'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogo} className="sr-only" disabled={uploading === 'logo'} />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Company name" value={emp.name} onChange={(e) => setEmp((f) => ({ ...f, name: e.target.value }))} placeholder="Acme Corp" autoComplete="organization" />
              <Input label="Industry" value={emp.industry} onChange={(e) => setEmp((f) => ({ ...f, industry: e.target.value }))} placeholder="Software & Technology" />
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Input label="Website" type="url" value={emp.website} onChange={(e) => setEmp((f) => ({ ...f, website: e.target.value }))} placeholder="https://company.com" className="sm:col-span-1" />
              <Input label="Founded" type="number" inputMode="numeric" value={emp.foundedYear} onChange={(e) => setEmp((f) => ({ ...f, foundedYear: e.target.value }))} placeholder="2018" />
              <div>
                <label htmlFor="companySize" className="field-label">Size</label>
                <select id="companySize" value={emp.companySize} onChange={(e) => setEmp((f) => ({ ...f, companySize: e.target.value }))} className="field">
                  <option value="">Select size</option>
                  {COMPANY_SIZES.map((sz) => <option key={sz} value={sz}>{sz} employees</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="companyDescription" className="field-label">About the company</label>
              <textarea id="companyDescription" value={emp.description} onChange={(e) => setEmp((f) => ({ ...f, description: e.target.value }))} rows={5} placeholder="What you do, who you serve, what it's like to work there." className="field" />
            </div>
          </FormSection>
        )}

        <div className="sticky bottom-0 z-20 -mx-4 flex flex-col gap-3 border-t border-line-strong bg-paper px-4 py-4 sm:mx-0 sm:flex-row sm:items-center sm:justify-end sm:px-0">
          {error && <Notice className="sm:mr-auto">{error}</Notice>}
          {success && <Notice tone="success" className="sm:mr-auto">{success}</Notice>}
          <Button type="submit" loading={saving} className="shrink-0">Save changes</Button>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default ProfileSettings;
