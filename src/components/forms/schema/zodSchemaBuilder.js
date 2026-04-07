import { z } from 'zod';
import { PATTERNS } from './validators';

/**
 * Build a Zod schema from normalized field configs (output of parseSchema).
 * This replaces the manual validators.js chain with Zod's composable validation.
 *
 * @param {Object} fields - The fields map from NormalizedFormConfig
 * @returns {z.ZodObject} A Zod schema for form validation
 */
export function buildZodSchema(fields) {
  const shape = {};

  for (const [name, config] of Object.entries(fields)) {
    let fieldSchema = buildFieldSchema(config);
    shape[name] = fieldSchema;
  }

  return z.object(shape);
}

function buildFieldSchema(config) {
  const { fieldType, required, additionalInfo: info = {} } = config;

  switch (fieldType) {
    case 'checkbox':
      return required ? z.boolean().refine(v => v === true, { message: 'This field is required' }) : z.boolean().optional();

    case 'number': {
      // Numbers come as strings from inputs, so accept both
      let schema = z.union([z.string(), z.number()]).optional();
      if (required) {
        schema = z.union([z.string(), z.number()])
          .refine(v => v !== '' && v !== null && v !== undefined, { message: 'This field is required' });
      }
      return schema;
    }

    case 'multi-select':
      return required
        ? z.array(z.any()).min(1, 'Select at least one option')
        : z.array(z.any()).optional();

    case 'async-search-select':
      // Can be string (display text) or object (full entity)
      if (required) {
        return z.any().refine(v => v !== '' && v !== null && v !== undefined, { message: 'This field is required' });
      }
      return z.any().optional();

    case 'document':
      // File or boolean (uploaded flag)
      return z.any().optional();

    default: {
      // String-based fields: text, textarea, select, date, time, masked-input, etc.
      let schema = z.string().optional().or(z.literal('').optional()).or(z.null().optional());

      if (required) {
        schema = z.string({ required_error: 'This field is required' })
          .min(1, 'This field is required');
      } else {
        schema = z.string().optional().or(z.literal('')).or(z.null());
      }

      // String length constraints
      if (info.min != null && required) {
        schema = schema.refine(
          v => !v || v.length >= info.min,
          { message: `Minimum ${info.min} characters` }
        );
      }
      if (info.max != null) {
        schema = schema.refine(
          v => !v || v.length <= info.max,
          { message: `Maximum ${info.max} characters` }
        );
      }

      // Pattern validation (PAN, GST, AADHAAR, IFSC)
      if (info.ValidationType && PATTERNS[info.ValidationType]) {
        const p = PATTERNS[info.ValidationType];
        schema = schema.refine(
          v => !v || p.regex.test(v),
          { message: p.message }
        );
      }

      return schema;
    }
  }
}
