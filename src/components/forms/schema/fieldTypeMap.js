/**
 * Maps backend field type strings to internal renderer keys.
 * The Additional_Info.type takes precedence over the field.type.
 */

const BACKEND_TYPE_MAP = {
  'Text Box(Single Line)': 'text',
  'Text Box(Multi Line)': 'textarea',
  'Number': 'number',
  'Dropdown': 'select',
  'Check-Box': 'checkbox',
  'Date': 'date',
  'time': 'time',
  'radio-type': 'radio',
  'Mobile No': 'number',       // number with min/max constraints
  'Multi-Select': 'multi-select',
};

const ADDITIONAL_TYPE_MAP = {
  'InputDropForQuery': 'async-search-select',
  'GoogleSearch': 'google-places',
  'inputMask': 'masked-input',
  'apiButtonInput': 'api-button-input',
};

/**
 * Resolve the effective field type from backend type + Additional_Info override.
 * @param {string|null} backendType - The field.type from the API
 * @param {string|null} additionalInfoType - The Additional_Info.type override
 * @returns {string} Internal renderer key
 */
export function resolveFieldType(backendType, additionalInfoType) {
  if (additionalInfoType && ADDITIONAL_TYPE_MAP[additionalInfoType]) {
    return ADDITIONAL_TYPE_MAP[additionalInfoType];
  }
  if (backendType && BACKEND_TYPE_MAP[backendType]) {
    return BACKEND_TYPE_MAP[backendType];
  }
  return 'text'; // default fallback
}
