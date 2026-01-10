/**
 * Validation utilities for form validation
 */

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    return { valid: false, error: "Email is required" };
  }
  if (!emailRegex.test(email)) {
    return { valid: false, error: "Please enter a valid email address" };
  }
  return { valid: true };
};

/**
 * Validate password strength
 */
export const validatePassword = (password) => {
  if (!password) {
    return { valid: false, error: "Password is required" };
  }
  if (password.length < 8) {
    return {
      valid: false,
      error: "Password must be at least 8 characters long",
    };
  }
  if (!/(?=.*[a-z])/.test(password)) {
    return {
      valid: false,
      error: "Password must contain at least one lowercase letter",
    };
  }
  if (!/(?=.*[A-Z])/.test(password)) {
    return {
      valid: false,
      error: "Password must contain at least one uppercase letter",
    };
  }
  if (!/(?=.*\d)/.test(password)) {
    return { valid: false, error: "Password must contain at least one number" };
  }
  return { valid: true };
};

/**
 * Validate required field
 */
export const validateRequired = (value, fieldName = "This field") => {
  if (!value || (typeof value === "string" && !value.trim())) {
    return { valid: false, error: `${fieldName} is required` };
  }
  return { valid: true };
};

/**
 * Validate minimum length
 */
export const validateMinLength = (
  value,
  minLength,
  fieldName = "This field"
) => {
  if (!value || value.length < minLength) {
    return {
      valid: false,
      error: `${fieldName} must be at least ${minLength} characters long`,
    };
  }
  return { valid: true };
};

/**
 * Validate maximum length
 */
export const validateMaxLength = (
  value,
  maxLength,
  fieldName = "This field"
) => {
  if (value && value.length > maxLength) {
    return {
      valid: false,
      error: `${fieldName} must be no more than ${maxLength} characters long`,
    };
  }
  return { valid: true };
};

/**
 * Validate URL format
 */
export const validateURL = (url) => {
  if (!url) {
    return { valid: true }; // URL is optional
  }
  try {
    new URL(url);
    return { valid: true };
  } catch {
    return { valid: false, error: "Please enter a valid URL" };
  }
};

/**
 * Validate date (must be in the future)
 */
export const validateFutureDate = (date) => {
  if (!date) {
    return { valid: false, error: "Date is required" };
  }
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (selectedDate < today) {
    return { valid: false, error: "Date must be in the future" };
  }
  return { valid: true };
};

/**
 * Validate number range
 */
export const validateNumberRange = (
  value,
  min,
  max,
  fieldName = "This field"
) => {
  const num = Number(value);
  if (isNaN(num)) {
    return { valid: false, error: `${fieldName} must be a number` };
  }
  if (min !== undefined && num < min) {
    return { valid: false, error: `${fieldName} must be at least ${min}` };
  }
  if (max !== undefined && num > max) {
    return { valid: false, error: `${fieldName} must be no more than ${max}` };
  }
  return { valid: true };
};

/**
 * Validate launch form
 */
export const validateLaunchForm = (formData) => {
  const errors = {};

  // Title validation
  const titleValidation = validateRequired(formData.title, "Title");
  if (!titleValidation.valid) errors.title = titleValidation.error;
  else {
    const titleLength = validateMinLength(formData.title, 3, "Title");
    if (!titleLength.valid) errors.title = titleLength.error;
  }

  // Description validation
  const descValidation = validateRequired(formData.description, "Description");
  if (!descValidation.valid) errors.description = descValidation.error;
  else {
    const descLength = validateMinLength(
      formData.description,
      10,
      "Description"
    );
    if (!descLength.valid) errors.description = descLength.error;
  }

  // Target date validation
  if (formData.targetDate) {
    const dateValidation = validateFutureDate(formData.targetDate);
    if (!dateValidation.valid) errors.targetDate = dateValidation.error;
  }

  // Budget validation
  if (formData.budget?.amount) {
    const budgetValidation = validateNumberRange(
      formData.budget.amount,
      0,
      undefined,
      "Budget"
    );
    if (!budgetValidation.valid) errors.budget = budgetValidation.error;
  }

  // Website URL validation
  if (formData.websiteUrl) {
    const urlValidation = validateURL(formData.websiteUrl);
    if (!urlValidation.valid) errors.websiteUrl = urlValidation.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate task form
 */
export const validateTaskForm = (formData) => {
  const errors = {};

  const titleValidation = validateRequired(formData.title, "Task title");
  if (!titleValidation.valid) errors.title = titleValidation.error;

  if (formData.dueDate) {
    const dateValidation = validateFutureDate(formData.dueDate);
    if (!dateValidation.valid) errors.dueDate = dateValidation.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate profile form
 */
export const validateProfileForm = (formData) => {
  const errors = {};

  const nameValidation = validateRequired(formData.name, "Name");
  if (!nameValidation.valid) errors.name = nameValidation.error;
  else {
    const nameLength = validateMinLength(formData.name, 2, "Name");
    if (!nameLength.valid) errors.name = nameLength.error;
  }

  if (formData.email) {
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.valid) errors.email = emailValidation.error;
  }

  if (formData.website) {
    const urlValidation = validateURL(formData.website);
    if (!urlValidation.valid) errors.website = urlValidation.error;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Format custom URL slug (lowercase, alphanumeric, hyphens only)
 * Removes invalid characters, collapses multiple hyphens, removes leading/trailing hyphens
 */
export const formatCustomUrl = (value) => {
  if (!value) return "";
  // Convert to lowercase, replace spaces and invalid chars with hyphens
  let formatted = value.toLowerCase().replace(/[^a-z0-9-]/g, "-");
  // Collapse multiple consecutive hyphens into single hyphen
  formatted = formatted.replace(/-+/g, "-");
  // Remove leading and trailing hyphens
  formatted = formatted.replace(/^-+|-+$/g, "");
  return formatted;
};

/**
 * Validate custom URL slug
 * Must be lowercase alphanumeric with hyphens only, no leading/trailing hyphens
 */
export const validateCustomUrl = (customUrl, required = false) => {
  if (!customUrl) {
    if (required) {
      return { valid: false, error: "Custom URL is required" };
    }
    return { valid: true }; // Optional field
  }

  // Check if it contains only lowercase letters, numbers, and hyphens
  if (!/^[a-z0-9-]+$/.test(customUrl)) {
    return {
      valid: false,
      error: "Custom URL must be lowercase alphanumeric with hyphens only",
    };
  }

  // Check for leading or trailing hyphens
  if (customUrl.startsWith("-") || customUrl.endsWith("-")) {
    return {
      valid: false,
      error: "Custom URL cannot start or end with a hyphen",
    };
  }

  // Check for consecutive hyphens
  if (customUrl.includes("--")) {
    return {
      valid: false,
      error: "Custom URL cannot contain consecutive hyphens",
    };
  }

  // Check minimum length
  if (customUrl.length < 3) {
    return {
      valid: false,
      error: "Custom URL must be at least 3 characters long",
    };
  }

  // Check maximum length (reasonable limit for URLs)
  if (customUrl.length > 50) {
    return {
      valid: false,
      error: "Custom URL must be no more than 50 characters long",
    };
  }

  return { valid: true };
};
