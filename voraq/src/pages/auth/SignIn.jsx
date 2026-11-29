import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthCard from '../../components/auth/AuthCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Notice from '../../components/ui/Notice';
import { login, getMe } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';

const SignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthUser } = useAuth();
  const flash = location.state?.message;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(formData.email, formData.password);
      // The password was right, so the session has already started.
      const fresh = await getMe().catch(() => null);
      const signedIn = fresh || res.data?.user;
      setAuthUser(signedIn);
      navigate(signedIn?.role === 'employer' ? '/dashboard/employer' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your account"
      footer={<>Don't have an account? <Link to="/auth/signup" className="link">Sign up</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-4">
        {flash && !error && <Notice tone="success">{flash}</Notice>}
        <Input
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          helperText="Use the email address you signed up with."
          required
        />
        <div>
          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            helperText="Passwords are case-sensitive."
            required
          />
          <div className="mt-2 flex justify-end">
            <Link to="/auth/forgot-password" className="link text-sm">Forgot password?</Link>
          </div>
        </div>
        {error && <Notice>{error}</Notice>}
        <Button type="submit" size="lg" loading={loading} className="w-full">Sign in</Button>
      </form>
    </AuthCard>
  );
};

export default SignIn;
