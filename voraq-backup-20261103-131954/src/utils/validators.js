export const validators = {
  // Email validation
  email: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Phone number validation (supports international formats)
  phone: (phone) => {
    const phoneRegex = /^\+?[\d\s-()]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  },

  // OTP validation (6 digits)
  otp: (otp) => {
    return /^\d{6}$/.test(otp);
  },

  // Name validation (letters, spaces, hyphens, apostrophes)
  name: (name) => {
    const nameRegex = /^[a-zA-Z\s'-]+$/;
    return nameRegex.test(name) && name.trim().length >= 2;
  },

  // Password validation (if needed for future use)
  password: (password) => {
    return password.length >= 8;
  },

  // URL validation
  url: (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  // Salary range validation
  salary: (min, max) => {
    const minNum = parseInt(min);
    const maxNum = parseInt(max);
    return !isNaN(minNum) && !isNaN(maxNum) && minNum <= maxNum;
  },
};

export default validators;