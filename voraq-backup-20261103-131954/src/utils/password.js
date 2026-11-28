// Mirrors jobseekBackend's utils/validators.js validatePassword() exactly.
// Keeping this in sync matters: previously this page only checked length,
// so a password could look valid here and still be rejected by the server
// for missing an uppercase letter, a number, or a special character —
// confusing after already receiving a verification code.
export const PASSWORD_HINT = 'At least 8 characters, with uppercase, lowercase, a number, and a special character (@$!%*?&).';

export const validatePassword = (password) => {
  const errors = [];
  if (!password || password.length < 8) errors.push('at least 8 characters');
  if (!/(?=.*[a-z])/.test(password)) errors.push('a lowercase letter');
  if (!/(?=.*[A-Z])/.test(password)) errors.push('an uppercase letter');
  if (!/(?=.*\d)/.test(password)) errors.push('a number');
  if (!/(?=.*[@$!%*?&])/.test(password)) errors.push('a special character (@$!%*?&)');

  return {
    isValid: errors.length === 0,
    message: errors.length ? `Password needs ${errors.join(', ')}` : '',
  };
};
