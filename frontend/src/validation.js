// Client-side checks that mirror the API rules, so users see errors before submitting.

export function validateRegistration({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'Enter a valid email address';
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'At least 8 characters with upper case, lower case and a number';
  }
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

export function requiredFields(values, fields) {
  const errors = {};
  fields.forEach(([key, label]) => {
    if (!String(values[key] ?? '').trim()) errors[key] = `${label} is required`;
  });
  return errors;
}
