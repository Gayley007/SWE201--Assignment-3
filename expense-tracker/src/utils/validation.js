// Pure functions for the common validation rules. Centralizing them keeps
// the form components small and ensures consistent error messages.

export const required = (value, fieldName = 'This field') => {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${fieldName} is required`;
  }
  return null;
};

export const minLength = (value, min, fieldName = 'This field') => {
  if (value && value.length < min) {
    return `${fieldName} must be at least ${min} characters`;
  }
  return null;
};

export const isEmail = (value) => {
  // Simple but effective email regex — good enough for client-side checks.
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (value && !re.test(value)) {
    return 'Please enter a valid email';
  }
  return null;
};

export const isPositiveNumber = (value, fieldName = 'Amount') => {
  const num = Number(value);
  if (isNaN(num) || num <= 0) {
    return `${fieldName} must be a positive number`;
  }
  return null;
};