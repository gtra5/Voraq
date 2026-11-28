import { useState, useRef } from 'react';
import { motion } from 'framer-motion';

const OtpInput = ({ length = 6, onComplete, value = '', onChange }) => {
  const [otp, setOtp] = useState(value.split(''));
  const [prevValue, setPrevValue] = useState(value);
  const inputRefs = useRef([]);
  const filled = otp.filter(Boolean).length;

  // Resync the internal array when the parent value changes (e.g. autofill)
  if (value !== prevValue) {
    setPrevValue(value);
    setOtp(value.split(''));
  }

  const handleChange = (index, e) => {
    const val = e.target.value;
    if (!/^\d*$/.test(val)) return;

    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);

    const otpString = newOtp.join('');
    onChange?.(otpString);

    if (val && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (otpString.length === length) {
      onComplete?.(otpString);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim().slice(0, length);
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = pastedData.split('');
    setOtp(newOtp);
    onChange?.(pastedData);

    if (pastedData.length === length) {
      onComplete?.(pastedData);
    } else {
      inputRefs.current[pastedData.length]?.focus();
    }
  };

  return (
    <div className="relative pt-9">
      {/* Arc progress indicator — fills as digits are entered */}
      <svg className="absolute top-0 left-1/2 h-8 w-full max-w-64 -translate-x-1/2" viewBox="0 0 256 32" aria-hidden="true">
        <path d="M 16 16 Q 128 32 240 16" stroke="var(--line-strong)" strokeWidth="2" fill="none" />
        <motion.path
          d="M 16 16 Q 128 32 240 16"
          stroke="var(--brand)"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: filled / length }}
          transition={{ duration: 0.3 }}
        />
        {[...Array(length)].map((_, i) => {
          const progress = i / (length - 1);
          const x = 16 + progress * 224;
          const y = 16 + Math.sin(progress * Math.PI) * 8;
          return (
            <circle key={i} cx={x} cy={y} r={otp[i] ? 4 : 3} fill={otp[i] ? 'var(--brand)' : 'var(--line-strong)'} style={{ transition: 'r 150ms, fill 150ms' }} />
          );
        })}
      </svg>

      <div className="grid grid-cols-6 gap-2 sm:gap-2.5" role="group" aria-label="Verification code">
        {Array.from({ length }).map((_, index) => (
          <input
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            aria-label={`Digit ${index + 1} of ${length}`}
            value={otp[index] || ''}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            className={`field h-14 min-w-0 px-0 text-center text-2xl font-semibold tabular-nums ${otp[index] ? 'border-brand' : ''}`}
          />
        ))}
      </div>
    </div>
  );
};

export default OtpInput;
