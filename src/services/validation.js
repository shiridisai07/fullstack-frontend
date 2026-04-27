// ==========================================================================
//  REUSABLE VALIDATION UTILITIES
//  Clean, composable validation for auth forms (Login + Register)
// ==========================================================================

/**
 * Validate email field.
 * @returns {string} Error message, or empty string if valid.
 */
export const validateEmail = (email) => {
  if (!email || email.trim() === '') {
    return 'Please enter your email address.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  return '';
};

/**
 * Validate password field for LOGIN (presence check only).
 * @returns {string} Error message, or empty string if valid.
 */
export const validateLoginPassword = (password) => {
  if (!password || password.trim() === '') {
    return 'Please enter your password.';
  }
  // Basic format check — at least 6 characters
  if (password.length < 6) {
    return 'Invalid password format.';
  }
  return '';
};

/**
 * Validate password field for REGISTRATION (strength rules).
 * Rules: min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char.
 * @returns {string} Error message with exact missing requirement, or empty string.
 */
export const validateRegisterPassword = (password) => {
  if (!password || password.trim() === '') {
    return 'Please enter your password.';
  }

  const missing = [];

  if (password.length < 8) {
    missing.push('at least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    missing.push('at least 1 uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    missing.push('at least 1 lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    missing.push('at least 1 number');
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password)) {
    missing.push('at least 1 special character');
  }

  if (missing.length > 0) {
    return 'Password must contain ' + missing.join(', ') + '.';
  }

  return '';
};

/**
 * Validate confirm password matches password.
 * @returns {string} Error message, or empty string if valid.
 */
export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword || confirmPassword.trim() === '') {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return '';
};

/**
 * Validate name field.
 * @returns {string} Error message, or empty string if valid.
 */
export const validateName = (name) => {
  if (!name || name.trim() === '') {
    return 'Please enter your full name.';
  }
  return '';
};
