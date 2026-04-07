/**
 * Pure validation functions for form fields.
 * Each validator: (value, allValues?) => string | null
 */

export const required = (value) => {
  if (value === null || value === undefined || value === '' || value === false) {
    return 'This field is required';
  }
  return null;
};

export const minLength = (min) => (value) => {
  if (value && typeof value === 'string' && value.length < min) {
    return `Minimum ${min} characters`;
  }
  return null;
};

export const maxLength = (max) => (value) => {
  if (value && typeof value === 'string' && value.length > max) {
    return `Maximum ${max} characters`;
  }
  return null;
};

export const minValue = (min) => (value) => {
  const num = Number(value);
  if (value !== null && value !== undefined && value !== '' && !isNaN(num) && num < min) {
    return `Minimum value is ${min}`;
  }
  return null;
};

export const maxValue = (max) => (value) => {
  const num = Number(value);
  if (value !== null && value !== undefined && value !== '' && !isNaN(num) && num > max) {
    return `Maximum value is ${max}`;
  }
  return null;
};

export const pattern = (regex, message) => (value) => {
  if (value && typeof value === 'string' && !regex.test(value)) {
    return message;
  }
  return null;
};

/** Pre-built validation patterns for Indian business formats */
export const PATTERNS = {
  PAN: {
    regex: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
    message: 'Invalid PAN format (e.g. ABCDE1234F)',
  },
  GST: {
    regex: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][A-Z0-9][Z][A-Z0-9]$/,
    message: 'Invalid GST format',
  },
  AADHAAR: {
    regex: /^[0-9]{12}$/,
    message: 'Aadhaar must be 12 digits',
  },
  IFSC: {
    regex: /^[A-Z]{4}0[A-Z0-9]{6}$/,
    message: 'Invalid IFSC code',
  },
};

/**
 * Build a validator chain from a normalized field config.
 */
export function buildValidators(fieldConfig) {
  const chain = [];
  const info = fieldConfig.additionalInfo || {};

  if (fieldConfig.required) {
    chain.push(required);
  }

  // For text-like fields: string length constraints
  if (info.min != null && fieldConfig.fieldType !== 'number') {
    chain.push(minLength(info.min));
  }
  if (info.max != null && fieldConfig.fieldType !== 'number') {
    chain.push(maxLength(info.max));
  }

  // Pattern-based validation
  if (info.ValidationType && PATTERNS[info.ValidationType]) {
    const p = PATTERNS[info.ValidationType];
    chain.push(pattern(p.regex, p.message));
  }

  return chain;
}

/**
 * Run all validators for a field and return the first error.
 */
export function runValidation(fieldConfig, value) {
  const validators = buildValidators(fieldConfig);
  for (const v of validators) {
    const error = v(value);
    if (error) return error;
  }
  return null;
}
