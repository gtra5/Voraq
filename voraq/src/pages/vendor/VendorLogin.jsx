import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthCard from '../../components/auth/AuthCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Notice from '../../components/ui/Notice';
import Seo from '../../components/Seo';
import { login, getMe, logout } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';

// Dedicated entry for recruiter agencies. Same sign-in as everyone else (email + password);
// after signing in it checks the account really is a vendor and lands on the vendor portal.
const VendorLogin = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuthUser } = useAuth();
  const flash = useLocation().state?.message;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(form.email, form.password);
      const fresh = await getMe().catch(() => null);
      const signedIn = fresh || res.data?.user;
      if (!signedIn?.isVendor) {
        // Right password, but not an agency account: end the session we just started.
        await logout().catch(() => {});
        setError("That account isn't a vendor account. Use the regular sign in, or contact us for vendor access.");
        setLoading(false);
        return;
      }
      setAuthUser(signedIn);
      navigate('/vendor');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Vendor sign in"
      subtitle="For recruiter agencies managing clients and candidates."
      footer={<>Not an agency? <Link to="/auth/signin" className="link">Employer or job seeker sign in</Link></>}
    >
      <Seo title="Vendor sign in" />
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-4">
        {flash && !error && <Notice tone="info">{flash}</Notice>}
        <Input label="Agency email" name="email" type="email" autoComplete="email" placeholder="you@agency.com" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <Input label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        {error && <Notice>{error}</Notice>}
        <Button type="submit" size="lg" loading={loading} className="w-full">Sign in</Button>
        <p className="text-center text-[0.8125rem] text-ink-3">Vendor access is granted by the Voraq team. <Link to="/contact" className="link">Contact us</Link> to get started.</p>
      </form>
    </AuthCard>
  );
};

export default VendorLogin;
