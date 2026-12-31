const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates a student's full name.
 * @param {string} name
 * @param {{ minLength?: number }} [options]
 * @returns {string} Error message, or empty string if valid.
 */
export function validateName(name, { minLength = 2 } = {}) {
  const trimmed = (name || '').trim();
  if (!trimmed) {
    return 'Please enter your full name.';
  }
  if (trimmed.length < minLength) {
    return `Name must be at least ${minLength} characters.`;
  }
  return '';
}

/**
 * Validates an email address.
 * @param {string} email
 * @returns {string} Error message, or empty string if valid.
 */
export function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (!trimmed) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g. name@example.com).';
  }
  return '';
}

/**
 * Validates a password.
 * @param {string} password
 * @param {{ minLength?: number }} [options]
 * @returns {string} Error message, or empty string if valid.
 */
export function validatePassword(password, { minLength = 6 } = {}) {
  if (!password) {
    return 'Please enter your password.';
  }
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  return '';
}

/**
 * Validates that the confirmation password is present and matches the password.
 * @param {string} password
 * @param {string} confirmPassword
 * @returns {string} Error message, or empty string if valid.
 */
export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (confirmPassword !== password) {
    return 'Passwords do not match.';
  }
  return '';
}

/**
 * Validates all fields on the Login form.
 * @param {{ email: string, password: string }} values
 * @returns {{ isValid: boolean, errors: { email?: string, password?: string } }}
 */
export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);

  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates all fields on the Registration form.
 * @param {{ name: string, email: string, password: string, confirmPassword: string }} values
 * @returns {{ isValid: boolean, errors: { name?: string, email?: string, password?: string, confirmPassword?: string } }}
 */
export function validateRegisterForm({
  name,
  email,
  password,
  confirmPassword,
}) {
  const errors = {};
  const nameError = validateName(name);
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);
  const confirmPasswordError = validateConfirmPassword(password, confirmPassword);

  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
