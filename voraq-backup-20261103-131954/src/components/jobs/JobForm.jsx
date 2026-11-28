import { useState, useEffect } from 'react';
import Button from '../ui/Button';
import MultiSelect from '../ui/MultiSelect';
import { createJob, updateJob, getProfessions } from '../../services/jobService';
import { useSkillsStore } from '../../stores/skillsStore';
import { useToast } from '../../hooks/useToast';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Hybrid'];
const EXPERIENCE_LEVELS = ['Entry Level', 'Intermediate', 'Expert', 'Director'];
const CATEGORIES = ['Web Development', 'Mobile Development', 'UI/UX Design', 'Data Science', 'DevOps', 'Cybersecurity', 'Cloud Computing', 'AI/ML', 'Other'];

const Req = () => <span className="text-danger" aria-hidden="true"> *</span>;

const FormSection = ({ title, children }) => (
  <fieldset className="flex flex-col gap-5">
    <legend className="mb-5 text-base font-semibold text-ink">{title}</legend>
    {children}
  </fieldset>
);

const JobForm = ({ initialData, onSuccess, onCancel }) => {
  const { toast } = useToast();
  const skillsList = useSkillsStore((s) => s.skills);
  const loadSkills = useSkillsStore((s) => s.load);
  const [loading, setLoading] = useState(false);
  const [professionOptions, setProfessionOptions] = useState([]);
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    description: initialData?.description || '',
    requirements: initialData?.requirements || '',
    responsibilities: initialData?.responsibilities || '',
    benefits: initialData?.benefits || '',
    location: initialData?.location || '',
    jobType: initialData?.jobType || '',
    experienceLevel: initialData?.experienceLevel || '',
    category: initialData?.category || '',
    profession: initialData?.profession || '',
    salary: { min: initialData?.salary?.min || '', max: initialData?.salary?.max || '', currency: initialData?.salary?.currency || 'USD' },
    skills: initialData?.skills || [],
    applicationDeadline: initialData?.applicationDeadline ? String(initialData.applicationDeadline).slice(0, 10) : '',
  });

  useEffect(() => {
    getProfessions().then((list) => setProfessionOptions(list.map((p) => p.name))).catch(() => {});
    loadSkills();
  }, [loadSkills]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('salary.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({ ...prev, salary: { ...prev.salary, [field]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const toLines = (value) => {
      const text = Array.isArray(value) ? value.join('\n') : (value || '');
      return text.split('\n').map((l) => l.trim()).filter(Boolean);
    };
    try {
      const resp = Array.isArray(formData.responsibilities) ? formData.responsibilities.join('\n') : (formData.responsibilities || '');
      const payload = {
        title: formData.title,
        description: [formData.description, resp].filter(Boolean).join('\n\n'),
        location: formData.location, jobType: formData.jobType, profession: formData.profession,
        category: formData.category, experienceLevel: formData.experienceLevel,
        applicationDeadline: formData.applicationDeadline,
        salary: { min: parseFloat(formData.salary.min) || 0, max: parseFloat(formData.salary.max) || 0, currency: formData.salary.currency },
        skills: formData.skills, requirements: toLines(formData.requirements), benefits: toLines(formData.benefits),
      };
      if (initialData?._id) { await updateJob(initialData._id, payload); toast.success('Job updated successfully'); }
      else { await createJob(payload); toast.success('Job posted successfully'); }
      onSuccess();
    } catch (err) {
      // 403 = the plan's job-post limit; the message says to upgrade.
      toast.error(err.response?.status === 403 ? err.response.data?.message || 'Plan limit reached' : 'Failed to save job');
    }
    finally { setLoading(false); }
  };

  const textValue = (v) => (Array.isArray(v) ? v.join('\n') : v);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-10">
      <FormSection title="Role basics">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="jf-title" className="field-label">Job title<Req /></label>
            <input id="jf-title" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Senior Frontend Developer" className="field" />
          </div>
          <div>
            <label htmlFor="jf-loc" className="field-label">Location<Req /></label>
            <input id="jf-loc" name="location" value={formData.location} onChange={handleChange} required placeholder="e.g. San Francisco, CA" className="field" />
          </div>
        </div>

        <div>
          <label htmlFor="jf-prof" className="field-label">Profession<Req /></label>
          <select id="jf-prof" name="profession" value={formData.profession} onChange={handleChange} required className="field">
            <option value="">Select profession</option>
            {professionOptions.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="jf-type" className="field-label">Job type<Req /></label>
            <select id="jf-type" name="jobType" value={formData.jobType} onChange={handleChange} required className="field">
              <option value="">Select type</option>
              {JOB_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="jf-exp" className="field-label">Experience level<Req /></label>
            <select id="jf-exp" name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} required className="field">
              <option value="">Select level</option>
              {EXPERIENCE_LEVELS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="jf-cat" className="field-label">Category<Req /></label>
            <select id="jf-cat" name="category" value={formData.category} onChange={handleChange} required className="field">
              <option value="">Select category</option>
              {CATEGORIES.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
      </FormSection>

      <FormSection title="Compensation & timing">
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="jf-min" className="field-label">Min salary (USD)</label>
            <input id="jf-min" name="salary.min" type="number" inputMode="numeric" min="0" value={formData.salary.min} onChange={handleChange} placeholder="50000" className="field tabular-nums" />
          </div>
          <div>
            <label htmlFor="jf-max" className="field-label">Max salary (USD)</label>
            <input id="jf-max" name="salary.max" type="number" inputMode="numeric" min="0" value={formData.salary.max} onChange={handleChange} placeholder="100000" className="field tabular-nums" />
          </div>
          <div>
            <label htmlFor="jf-deadline" className="field-label">Application deadline</label>
            <input id="jf-deadline" name="applicationDeadline" type="date" value={formData.applicationDeadline} onChange={handleChange} className="field" />
          </div>
        </div>
      </FormSection>

      <FormSection title="Details">
        <MultiSelect
          label="Skills"
          options={skillsList.length > 0 ? skillsList : CATEGORIES}
          selected={formData.skills}
          onChange={(selected) => setFormData((prev) => ({ ...prev, skills: selected }))}
          placeholder="Search and add skills…"
          allowCustom
        />

        <div>
          <label htmlFor="jf-desc" className="field-label">Description<Req /></label>
          <textarea id="jf-desc" name="description" value={formData.description} onChange={handleChange} required rows={5} placeholder="Describe the role…" className="field" />
        </div>
        <div>
          <label htmlFor="jf-resp" className="field-label">Responsibilities<Req /></label>
          <textarea id="jf-resp" name="responsibilities" value={textValue(formData.responsibilities)} onChange={handleChange} required rows={4} placeholder="List key responsibilities…" className="field" />
          <p className="field-hint">One per line.</p>
        </div>
        <div>
          <label htmlFor="jf-req" className="field-label">Requirements<Req /></label>
          <textarea id="jf-req" name="requirements" value={textValue(formData.requirements)} onChange={handleChange} required rows={4} placeholder="List required qualifications…" className="field" />
          <p className="field-hint">One per line.</p>
        </div>
        <div>
          <label htmlFor="jf-ben" className="field-label">Benefits</label>
          <textarea id="jf-ben" name="benefits" value={textValue(formData.benefits)} onChange={handleChange} rows={3} placeholder="List benefits and perks…" className="field" />
          <p className="field-hint">One per line.</p>
        </div>
      </FormSection>

      <div className="flex flex-col-reverse gap-2 border-t border-line pt-6 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{initialData?._id ? 'Update job' : 'Post job'}</Button>
      </div>
    </form>
  );
};

export default JobForm;
