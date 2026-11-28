import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthCard from '../../components/auth/AuthCard';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { forgotPassword } from '../../services/authService';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { setError('Email is required'); return; }
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      navigate('/auth/verify', { state: { email, type: 'password_reset' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Reset password"
      subtitle="Enter your email and we'll send you a code"
      footer={
        <Link to="/auth/signin" className="inline-flex items-center gap-1.5 rounded-md font-medium text-ink-2 hover:text-ink">
          <ArrowLeft size={15} aria-hidden="true" /> Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          helperText="Enter the email on your account — we'll send the reset code there."
          autoComplete="email"
          required
        />
        <Button type="submit" size="lg" loading={loading} className="w-full">Send reset code</Button>
      </form>
    </AuthCard>
  );
};

export default ForgotPassword;
