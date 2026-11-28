import { useState, useEffect } from 'react';
import { Camera, Check, CheckCircle, FileText, Loader2, Upload } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import MultiSelect from '../../components/ui/MultiSelect';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import Panel from '../../components/ui/Panel';
import PageHeader from '../../components/ui/PageHeader';
import Notice from '../../components/ui/Notice';
import { updateProfile, updateJobSeekerProfile, updateEmployerProfile, uploadAvatar, uploadResume, uploadCompanyLogo, updateProfessions } from '../../services/userService';
import { getProfessions } from '../../services/jobService';
import { getMe } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import { useSkillsStore } from '../../stores/skillsStore';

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
    try {
      await updateProfile({ firstName: basic.firstName, lastName: basic.lastName, phone: basic.phone || undefined });
      if (user.role === 'jobseeker') {
        await updateJobSeekerProfile({ headline: js.headline || undefined, skills: js.skills, portfolioUrl: js.portfolioUrl || undefined, linkedinUrl: js.linkedinUrl || undefined, githubUrl: js.githubUrl || undefined, preferredJobTypes: js.preferredJobTypes });
        await updateProfessions(professions);
      } else if (user.role === 'employer') {
        await updateEmployerProfile({ name: emp.name || undefined, industry: emp.industry || undefined, website: emp.website || undefined, description: emp.description || undefined, companySize: emp.companySize || undefined, foundedYear: emp.foundedYear ? Number(emp.foundedYear) : undefined });
      }
      const fresh = await getMe(); setAuthUser(fresh); setSuccess('Profile saved successfully.');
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

  return (
    <DashboardLayout>
      <PageHeader title="Profile settings" description="Keep your profile up-to-date to get the best job matches." />

      <form onSubmit={save} className="flex max-w-3xl flex-col gap-6">
        <Panel title="Basic info">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 rounded-2xl bg-sunken/70 p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-4">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile" className="size-16 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xl font-semibold text-brand-ink" aria-hidden="true">{(basic.firstName?.[0] || '?').toUpperCase()}</span>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">Profile photo</p>
                  <p className="text-[0.8125rem] text-ink-3">JPG, PNG or WebP · max 2 MB</p>
                </div>
              </div>
              <label className={`${uploadLabel} self-start sm:self-center`}>
                {uploading === 'avatar' ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Camera size={15} aria-hidden="true" />}
                {uploading === 'avatar' ? 'Uploading…' : 'Upload'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatar} className="sr-only" disabled={uploading === 'avatar'} />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="First name" value={basic.firstName} onChange={(e) => setBasic((b) => ({ ...b, firstName: e.target.value }))} placeholder="Jane" autoComplete="given-name" required />
              <Input label="Last name" value={basic.lastName} onChange={(e) => setBasic((b) => ({ ...b, lastName: e.target.value }))} placeholder="Doe" autoComplete="family-name" required />
            </div>
            <div>
              <label htmlFor="phone" className="field-label">Phone number</label>
              <PhoneInput id="phone" international defaultCountry="NG" value={basic.phone || ''} onChange={(value) => setBasic((b) => ({ ...b, phone: value || '' }))} className="field phone-field" autoComplete="tel" />
              <p className="field-hint">All countries supported.</p>
            </div>
          </div>
        </Panel>

        {user?.role === 'jobseeker' && (
          <Panel title="Job seeker profile">
            <div className="flex flex-col gap-5">
              <Input label="Professional headline" value={js.headline} onChange={(e) => setJs((f) => ({ ...f, headline: e.target.value }))} placeholder="e.g. Senior Frontend Engineer" />
              <div>
                <MultiSelect label="Skills" options={skillsList} selected={js.skills} onChange={(skills) => setJs((f) => ({ ...f, skills }))} placeholder="Search and add skills…" allowCustom />
                <p className="field-hint">Select from the list or type to add your own.</p>
              </div>
              {(user.profile?.verifiedSkills || []).length > 0 && (
                <div>
                  <p className="field-label flex items-center gap-1.5"><CheckCircle size={14} className="text-success" aria-hidden="true" /> Verified skills</p>
                  <div className="flex flex-wrap gap-2">
                    {user.profile.verifiedSkills.map((v) => (
                      <span key={v.skill} className={`chip ${v.passed ? 'bg-success-soft text-success' : ''}`}>
                        {v.passed && <Check size={12} aria-hidden="true" />} {v.skill} · <span className="tabular-nums">{v.score}%</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <MultiSelect label="Professions" options={professionList} selected={professions} onChange={setProfessions} placeholder="Select the fields you work in…" />
                <p className="field-hint">Choosing your professions personalises your job feed.</p>
              </div>
              <div>
                <p id="job-types-label" className="field-label">Preferred job types</p>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="job-types-label">
                  {PREFERRED_JOB_TYPES.map((t) => {
                    const on = js.preferredJobTypes.includes(t);
                    return (
                      <button
                        type="button"
                        key={t}
                        aria-pressed={on}
                        onClick={() => toggleJobType(t)}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors ${
                          on ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line-strong text-ink-2 hover:border-ink-3 hover:text-ink'
                        }`}
                      >
                        {on && <Check size={14} aria-hidden="true" />}{t}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Portfolio URL" type="url" value={js.portfolioUrl} onChange={(e) => setJs((f) => ({ ...f, portfolioUrl: e.target.value }))} placeholder="https://yourportfolio.com" />
                <Input label="LinkedIn URL" type="url" value={js.linkedinUrl} onChange={(e) => setJs((f) => ({ ...f, linkedinUrl: e.target.value }))} placeholder="https://linkedin.com/in/yourprofile" />
              </div>
              <Input label="GitHub URL" type="url" value={js.githubUrl} onChange={(e) => setJs((f) => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/yourusername" />
              <div className="flex flex-col gap-4 rounded-2xl bg-sunken/70 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface text-ink-2"><FileText size={19} aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">Resume</p>
                    {jsResume ? <a href={jsResume.url} target="_blank" rel="noopener noreferrer" className="link text-[0.8125rem]">View current resume</a> : <p className="text-[0.8125rem] text-ink-3">PDF, DOC or DOCX · max 20 MB</p>}
                    {resumeNote && <p className="text-[0.8125rem] font-medium text-success">{resumeNote}</p>}
                  </div>
                </div>
                <label className={`${uploadLabel} self-start sm:self-center`}>
                  {uploading === 'resume' ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Upload size={15} aria-hidden="true" />}
                  {uploading === 'resume' ? 'Uploading…' : jsResume ? 'Replace' : 'Upload resume'}
                  <input type="file" accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleResume} className="sr-only" disabled={uploading === 'resume'} />
                </label>
              </div>
            </div>
          </Panel>
        )}

        {user?.role === 'employer' && (
          <Panel title="Company info">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 rounded-2xl bg-sunken/70 p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Company logo" className="size-16 shrink-0 rounded-2xl border border-line bg-surface object-contain" />
                  ) : (
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-xl font-semibold text-brand-ink" aria-hidden="true">{(emp.name?.[0] || '?').toUpperCase()}</span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">Company logo</p>
                    <p className="text-[0.8125rem] text-ink-3">JPG, PNG or WebP · max 2 MB</p>
                  </div>
                </div>
                <label className={`${uploadLabel} self-start sm:self-center`}>
                  {uploading === 'logo' ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Camera size={15} aria-hidden="true" />}
                  {uploading === 'logo' ? 'Uploading…' : 'Upload'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogo} className="sr-only" disabled={uploading === 'logo'} />
                </label>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Company name" value={emp.name} onChange={(e) => setEmp((f) => ({ ...f, name: e.target.value }))} placeholder="Acme Corp" autoComplete="organization" />
                <Input label="Industry" value={emp.industry} onChange={(e) => setEmp((f) => ({ ...f, industry: e.target.value }))} placeholder="Software & Technology" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Website" type="url" value={emp.website} onChange={(e) => setEmp((f) => ({ ...f, website: e.target.value }))} placeholder="https://company.com" />
                <Input label="Founded year" type="number" inputMode="numeric" value={emp.foundedYear} onChange={(e) => setEmp((f) => ({ ...f, foundedYear: e.target.value }))} placeholder="2018" />
              </div>
              <div>
                <label htmlFor="companySize" className="field-label">Company size</label>
                <select id="companySize" value={emp.companySize} onChange={(e) => setEmp((f) => ({ ...f, companySize: e.target.value }))} className="field">
                  <option value="">Select size</option>
                  {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s} employees</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="companyDescription" className="field-label">Company description</label>
                <textarea id="companyDescription" value={emp.description} onChange={(e) => setEmp((f) => ({ ...f, description: e.target.value }))} rows={4} placeholder="Tell job seekers what your company does." className="field" />
              </div>
            </div>
          </Panel>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          {error && <Notice className="sm:mr-auto">{error}</Notice>}
          {success && <Notice tone="success" className="sm:mr-auto">{success}</Notice>}
          <Button type="submit" size="lg" loading={saving} className="shrink-0">Save changes</Button>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default ProfileSettings;
