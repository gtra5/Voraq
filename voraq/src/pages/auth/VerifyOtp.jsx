import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import AuthCard from '../../components/auth/AuthCard';
import OtpInput from '../../components/auth/OtpInput';
import Input from '../../components/ui/Input';
import Notice from '../../components/ui/Notice';
import { register, verifyLogin, getMe, resendOtp, resetPassword } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import useOtpTimer from '../../hooks/useOtpTimer';
import { validatePassword, PASSWORD_HINT } from '../../utils/password';

const COOLDOWN = 60;

const VerifyOtp = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [newPassword, setNewPassword] = useState('');
  const { timeLeft, canResend, start } = useOtpTimer(COOLDOWN);
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthUser, logout } = useAuth();
  const { email, type = 'registration', vendor = false } = location.state || {};

  useEffect(() => {
    if (!email) { navigate(type === 'login' ? '/auth/signin' : '/auth/signup'); return; }
    start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const triggerError = (msg) => { setError(msg); setShakeKey((k) => k + 1); };

  const handleComplete = async (code) => {
    if (code.length !== 6) return;
    setError('');
    setLoading(true);
    try {
      if (type === 'registration') {
        const res = await register(email, code);
        setAuthUser(res.data.user);
        navigate(res.data.user?.role === 'employer' ? '/dashboard/employer' : '/dashboard');
      } else if (type === 'login') {
        const res = await verifyLogin(email, code);
        const user = res.data?.user;
        const fresh = await getMe().catch(() => null);
        const signedIn = fresh || user;
        if (vendor && !signedIn?.isVendor) {
          // Right password, but not an agency account: end the session we just started.
          await logout();
          navigate('/vendor/login', { replace: true, state: { message: "That account isn't a vendor account. Use the regular sign in, or contact us for vendor access." } });
          return;
        }
        setAuthUser(signedIn);
        navigate(vendor ? '/vendor' : user?.role === 'employer' ? '/dashboard/employer' : '/dashboard');
      } else if (type === 'password_reset') {
        const passwordCheck = validatePassword(newPassword);
        if (!passwordCheck.isValid) {
          triggerError(newPassword ? passwordCheck.message : 'Enter your new password first');
          setLoading(false);
          return;
        }
        await resetPassword(email, code, newPassword);
        navigate('/auth/signin', { state: { message: 'Password reset — sign in with your new password' } });
      }
    } catch (err) {
      triggerError(err.response?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    setError('');
    try { await resendOtp(email, type); start(); }
    catch (err) { setError(err.response?.data?.message || 'Could not resend — try again shortly'); }
  };

  return (
    <AuthCard
      title="Check your email"
      subtitle={email ? <>We sent a 6-digit code to <span className="font-semibold text-ink">{email}</span></> : 'Enter the code from your email'}
    >
      <div className="flex flex-col gap-6 short:gap-5">
        {type === 'password_reset' && (
          <Input
            label="New password"
            type="password"
            placeholder="At least 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            helperText={PASSWORD_HINT}
          />
        )}

        <motion.div
          key={shakeKey}
          animate={shakeKey > 0 ? { x: [0, -8, 8, -8, 8, -4, 4, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <OtpInput length={6} value={otp} onChange={setOtp} onComplete={handleComplete} />
        </motion.div>

        <p className="-mt-3 text-center text-[0.8125rem] text-ink-3">
          Code expires in 10 minutes. Not in your inbox? Check spam, or resend below.
        </p>

        {error && <Notice>{error}</Notice>}

        <div className="flex min-h-6 items-center justify-center text-sm text-ink-2" aria-live="polite">
          {loading ? (
            <span className="inline-flex items-center gap-2"><Loader2 size={15} className="animate-spin" aria-hidden="true" /> Verifying…</span>
          ) : canResend ? (
            <button type="button" onClick={handleResend} className="link">Resend code</button>
          ) : (
            <span>Resend code in <span className="font-semibold text-ink tabular-nums">{timeLeft}s</span></span>
          )}
        </div>

        <Link
          to={type === 'registration' ? '/auth/signup' : '/auth/signin'}
          className="inline-flex items-center justify-center gap-1.5 self-center rounded-md text-sm font-medium text-ink-2 hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back
        </Link>
      </div>
    </AuthCard>
  );
};

export default VerifyOtp;
