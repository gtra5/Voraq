import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, Building2 } from 'lucide-react';
import AuthCard from '../../components/auth/AuthCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Notice from '../../components/ui/Notice';
import { preRegister } from '../../services/authService';
import { validatePassword, PASSWORD_HINT } from '../../utils/password';

const ROLES = [
  { key: 'jobseeker', label: 'Job seeker', icon: Briefcase },
  { key: 'employer', label: 'Employer', icon: Building2 },
];

const SignUp = ({ mode = 'jobseeker' }) => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'employer' || mode === 'employer' ? 'employer' : 'jobseeker';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { firstName, lastName, email, password } = formData;
      if (!firstName.trim() || !lastName.trim()) throw new Error('Please enter your first and last name');
      const passwordCheck = validatePassword(password);
      if (!passwordCheck.isValid) throw new Error(passwordCheck.message);
      await preRegister({ firstName, lastName, email, password, role });
      navigate('/auth/verify', { state: { email, type: 'registration' } });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Something went wrong.');
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start tracking your job search journey"
      footer={<>Already have an account? <Link to="/auth/signin" className="link">Sign in</Link></>}
    >
      <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-1 rounded-2xl bg-sunken p-1">
        {ROLES.map(({ key, label, icon: Icon }) => {
          const selected = role === key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setRole(key)}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
                selected ? 'bg-surface text-ink shadow-[0_1px_3px_rgb(18_32_59/0.12)]' : 'text-ink-2 hover:text-ink'
              }`}
            >
              <Icon size={16} className={selected ? 'text-brand-ink' : ''} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5 short:mt-5 short:gap-4">
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-4 short:gap-4">
          <Input label="First name" name="firstName" placeholder="John" value={formData.firstName} onChange={handleChange} autoComplete="given-name" required />
          <Input label="Last name" name="lastName" placeholder="Doe" value={formData.lastName} onChange={handleChange} autoComplete="family-name" required />
        </div>
        <Input
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          helperText="You'll sign in with this email, so make sure it's one you check."
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
          helperText={PASSWORD_HINT}
          required
        />
        {error && <Notice>{error}</Notice>}
        <div>
          <Button type="submit" size="lg" loading={loading} className="w-full">Send verification code</Button>
          <p className="mt-3 text-center text-[0.8125rem] text-ink-3 short:mt-2">We'll send a 6-digit code to your email to confirm your account.</p>
        </div>
      </form>
    </AuthCard>
  );
};

export default SignUp;
