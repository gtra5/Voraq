import { useState, useEffect, useCallback } from 'react';

const useOtpTimer = (initialTime = 30) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setTimeout(() => {
      setTimeLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, initialTime]);

  const start = useCallback(() => {
    setTimeLeft(initialTime);
  }, [initialTime]);

  const reset = useCallback(() => {
    setTimeLeft(initialTime);
  }, [initialTime]);

  return {
    timeLeft,
    isActive: timeLeft > 0,
    canResend: timeLeft === 0,
    start,
    reset,
  };
};

export default useOtpTimer;