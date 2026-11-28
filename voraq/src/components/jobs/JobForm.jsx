import { useState, useEffect } from 'react';
import Button from '../ui/Button';
import MultiSelect from '../ui/MultiSelect';
import FormSection from '../ui/FormSection';
import { createJob, updateJob, getProfessions } from '../../services/jobService';
import { useSkillsStore } from '../../stores/skillsStore';
import { useToast } from '../../hooks/useToast';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote', 'Hybrid'];
const EXPERIENCE_LEVELS = ['Entry Level', 'Intermediate', 'Expert', 'Director'];
const SALARY_CURRENCIES = ['USD', 'NGN', 'CAD'];
const CATEGORIES = ['Web Development', 'Mobile Development', 'UI/UX Design', 'Data Science', 'DevOps', 'Cybersecurity', 'Cloud Computing', 'AI/ML', 'Other'];

const Req = () => <span className="text-danger" aria-hidden="true"> *</span>;


const JobForm = ({ initialData, onSuccess, onCancel }) => {
  const { toast } = useToast();
  const skillsList = useSkillsStore((s) => s.skills);
  const loadSkills = useSkillsStore((s) => s.load);
  const [loading, setLoading] = useState(false);
  const [salaryError, setSalaryError] = useState('');
  const isEdit = Boolean(initialData?._id);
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
    if (name.startsWith('salary.')) setSalaryError('');
    if (name.startsWith('salary.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({ ...prev, salary: { ...prev.salary, [field]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const min = parseFloat(formData.salary.min);
    const max = parseFloat(formData.salary.max);
    if (min && max && min > max) {
      setSalaryError('The maximum should be at least the minimum.');
      document.getElementById('jf-max')?.focus();
      return;
    }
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

  const currency = formData.salary.currency || 'USD';

  return (
    <form onSubmit={handleSubmit}>
      <FormSection title="The role" description="What candidates see first in search results.">
        <div>
          <label htmlFor="jf-title" className="field-label">Job title<Req /></label>
          <input id="jf-title" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Senior Frontend Developer" className="field" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="jf-loc" className="field-label">Location<Req /></label>
            <input id="jf-loc" name="location" value={formData.location} onChange={handleChange} required placeholder="e.g. Lagos, or Remote" className="field" />
          </div>
          <div>
            <label htmlFor="jf-type" className="field-label">Job type<Req /></label>
            <select id="jf-type" name="jobType" value={formData.jobType} onChange={handleChange} required className="field">
              <option value="">Select type</option>
              {JOB_TYPES.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="jf-prof" className="field-label">Profession<Req /></label>
          <select id="jf-prof" name="profession" value={formData.profession} onChange={handleChange} required className="field" aria-describedby="jf-prof-hint">
            <option value="">Select profession</option>
            {professionOptions.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="jf-cat" className="field-label">Category<Req /></label>
            <select id="jf-cat" name="category" value={formData.category} onChange={handleChange} required className="field">
              <option value="">Select category</option>
              {CATEGORIES.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="jf-exp" className="field-label">Experience<Req /></label>
            <select id="jf-exp" name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} required className="field">
              <option value="">Select level</option>
              {EXPERIENCE_LEVELS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <p id="jf-prof-hint" className="field-hint -mt-2">Profession matches the job to job seekers’ “For you” feeds. Category is used in search filters.</p>
      </FormSection>

      <FormSection title="Pay & timing" description="Optional. Leave the salary blank to show “Salary not disclosed”.">
        <div className="grid gap-5 sm:grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <label htmlFor="jf-cur" className="field-label">Currency</label>
            <select id="jf-cur" name="salary.currency" value={currency} onChange={handleChange} className="field">
              {[...new Set([currency, ...SALARY_CURRENCIES])].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="jf-min" className="field-label">Minimum</label>
            <input id="jf-min" name="salary.min" type="number" inputMode="numeric" min="0" value={formData.salary.min} onChange={handleChange} placeholder="0" className="field tabular-nums" />
          </div>
          <div>
            <label htmlFor="jf-max" className="field-label">Maximum</label>
            <input id="jf-max" name="salary.max" type="number" inputMode="numeric" min="0" value={formData.salary.max} onChange={handleChange} placeholder="0" aria-invalid={salaryError ? true : undefined} aria-describedby={salaryError ? 'jf-max-error' : undefined} className="field tabular-nums" />
            {salaryError && <p id="jf-max-error" className="field-error">{salaryError}</p>}
          </div>
        </div>
        <div className="sm:max-w-[16rem]">
          <label htmlFor="jf-deadline" className="field-label">Apply by</label>
          <input id="jf-deadline" name="applicationDeadline" type="date" value={formData.applicationDeadline} onChange={handleChange} className="field" />
        </div>
      </FormSection>

      <FormSection title="Description" description="Plain text. Put each responsibility, requirement or benefit on its own line.">
        <div>
          <label htmlFor="jf-desc" className="field-label">About the role<Req /></label>
          <textarea id="jf-desc" name="description" value={formData.description} onChange={handleChange} required rows={6} placeholder="What the team does and what this person will own…" className="field" />
        </div>
        <div>
          <label htmlFor="jf-resp" className="field-label">Responsibilities{!isEdit && <Req />}</label>
          <textarea id="jf-resp" name="responsibilities" value={textValue(formData.responsibilities)} onChange={handleChange} required={!isEdit} rows={4} placeholder="One per line" className="field" />
          {isEdit && <p className="field-hint">Responsibilities you posted before are part of the description above. Add new ones here.</p>}
        </div>
        <div>
          <label htmlFor="jf-req" className="field-label">Requirements<Req /></label>
          <textarea id="jf-req" name="requirements" value={textValue(formData.requirements)} onChange={handleChange} required rows={4} placeholder="One per line" className="field" />
        </div>
      </FormSection>

      <FormSection title="Skills & benefits" description="Skills power matching; benefits help you stand out.">
        <MultiSelect
          label="Skills"
          options={skillsList.length > 0 ? skillsList : CATEGORIES}
          selected={formData.skills}
          onChange={(selected) => setFormData((prev) => ({ ...prev, skills: selected }))}
          placeholder="Search and add skills…"
          allowCustom
        />
        <div>
          <label htmlFor="jf-ben" className="field-label">Benefits</label>
          <textarea id="jf-ben" name="benefits" value={textValue(formData.benefits)} onChange={handleChange} rows={3} placeholder="One per line" className="field" />
        </div>
      </FormSection>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-col-reverse gap-2 border-t border-line-strong bg-paper px-4 py-4 sm:mx-0 sm:flex-row sm:justify-end sm:px-0">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{isEdit ? 'Save changes' : 'Post job'}</Button>
      </div>
    </form>
  );
};

export default JobForm;
