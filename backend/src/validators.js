// Input checks shared by the routes. Each returns an object of field -> message.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isStrongPassword(pw) {
  return typeof pw === 'string' && pw.length >= 8 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /\d/.test(pw);
}

function validateRegistration({ name, email, password, confirmPassword, role }) {
  const errors = {};
  if (!name || !String(name).trim()) errors.name = 'Name is required';
  else if (String(name).trim().length > 80) errors.name = 'Name must be 80 characters or fewer';
  if (!email || !EMAIL_RE.test(String(email).trim())) errors.email = 'Enter a valid email address';
  if (!isStrongPassword(password)) {
    errors.password = 'Password must be at least 8 characters and include upper case, lower case and a number';
  }
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  if (role !== undefined && !['client', 'lawyer'].includes(role)) errors.role = 'Choose client or lawyer';
  return errors;
}

module.exports = { EMAIL_RE, isStrongPassword, validateRegistration };
