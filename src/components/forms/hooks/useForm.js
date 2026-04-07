import { useCallback, useRef, useMemo } from 'react';
import { useForm as useRHF } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { buildZodSchema } from '../schema/zodSchemaBuilder';

// ─── Transforms ───────────────────────────────────────────────────────────────
function applyTransforms(value, transforms) {
  if (!transforms?.length || typeof value !== 'string') return value;
  let v = value;
  for (const t of transforms) {
    switch (t) {
      case 'allCaps': v = v.toUpperCase(); break;
      case 'firstCharCap': v = v.charAt(0).toUpperCase() + v.slice(1); break;
      case 'noSpaces': v = v.replace(/\s+/g, ''); break;
    }
  }
  return v;
}

// ─── Build defaults from field config ─────────────────────────────────────────
function buildDefaults(fields, overrides) {
  const values = {};
  for (const [name, config] of Object.entries(fields)) {
    if (overrides && name in overrides && overrides[name] != null) {
      values[name] = overrides[name];
    } else {
      switch (config.fieldType) {
        case 'checkbox': values[name] = false; break;
        case 'multi-select': values[name] = []; break;
        default: values[name] = '';
      }
    }
  }
  return values;
}

/**
 * useForm — wraps React Hook Form with schema-driven defaults, Zod validation,
 * input transforms, and focus-to-first-error.
 *
 * @param {Object} options
 * @param {Object} options.fields - Field map from parseSchema (NormalizedFormConfig.fields)
 * @param {Object} [options.initialValues] - For edit mode
 * @param {Function} [options.onSubmit] - async (values) => void
 * @returns {Object} Form API
 */
export function useForm({ fields = {}, initialValues, onSubmit }) {
  const fieldRefs = useRef({});

  const defaultValues = useMemo(() => buildDefaults(fields, initialValues), [fields, initialValues]);
  const zodSchema = useMemo(() => buildZodSchema(fields), [fields]);

  const rhf = useRHF({
    defaultValues,
    resolver: zodResolver(zodSchema),
    mode: 'onSubmit',        // validate on submit (not on every change)
    reValidateMode: 'onChange', // re-validate on change after first submit
  });

  const { formState: { errors, touchedFields, isSubmitting, isDirty, dirtyFields } } = rhf;

  // ─── setField (with transforms) ─────────────────────────────────────────
  const setField = useCallback((name, value) => {
    const config = fields[name];
    const transformed = config?.transforms ? applyTransforms(value, config.transforms) : value;
    rhf.setValue(name, transformed, { shouldDirty: true, shouldTouch: true });
  }, [fields, rhf]);

  // ─── setFields (bulk) ───────────────────────────────────────────────────
  const setFields = useCallback((partial) => {
    for (const [name, value] of Object.entries(partial)) {
      const config = fields[name];
      const v = config?.transforms ? applyTransforms(value, config.transforms) : value;
      rhf.setValue(name, v, { shouldDirty: true });
    }
  }, [fields, rhf]);

  // ─── getField ───────────────────────────────────────────────────────────
  const getField = useCallback((name) => rhf.getValues(name), [rhf]);

  // ─── setError / clearErrors ─────────────────────────────────────────────
  const setError = useCallback((name, message) => {
    rhf.setError(name, { type: 'manual', message });
  }, [rhf]);

  const clearErrors = useCallback((name) => {
    rhf.clearErrors(name);
  }, [rhf]);

  // ─── validate ───────────────────────────────────────────────────────────
  const validate = useCallback(async () => {
    const isValid = await rhf.trigger();

    if (!isValid) {
      // Focus first error field
      const errorKeys = Object.keys(rhf.formState.errors);
      if (errorKeys.length > 0) {
        const firstErrorField = errorKeys[0];
        requestAnimationFrame(() => {
          const el = fieldRefs.current[firstErrorField];
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const input = el.querySelector('input, textarea, select, button');
            input?.focus();
          }
        });
      }
    }

    return isValid;
  }, [rhf]);

  // ─── reset ──────────────────────────────────────────────────────────────
  const reset = useCallback((newValues) => {
    rhf.reset(newValues || defaultValues);
  }, [rhf, defaultValues]);

  // ─── submit ─────────────────────────────────────────────────────────────
  const submit = useCallback(async () => {
    return new Promise((resolve, reject) => {
      rhf.handleSubmit(
        async (data) => {
          try {
            await onSubmit?.(data);
            resolve(true);
          } catch (err) {
            reject(err);
          }
        },
        (errors) => {
          // Focus first error
          const errorKeys = Object.keys(errors);
          if (errorKeys.length > 0) {
            requestAnimationFrame(() => {
              const el = fieldRefs.current[errorKeys[0]];
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const input = el.querySelector('input, textarea, select, button');
                input?.focus();
              }
            });
          }
          resolve(false);
        }
      )();
    });
  }, [rhf, onSubmit]);

  // ─── registerRef ────────────────────────────────────────────────────────
  const registerRef = useCallback((name) => (node) => {
    if (node) fieldRefs.current[name] = node;
    else delete fieldRefs.current[name];
  }, []);

  // ─── fieldProps (convenience) ───────────────────────────────────────────
  const fieldProps = useCallback((name) => {
    const config = fields[name];
    const values = rhf.getValues();
    const fieldErrors = errors[name];

    return {
      value: values[name],
      onChange: (val) => setField(name, val),
      error: fieldErrors?.message,
      required: config?.required || false,
      disabled: config?.disabled || false,
    };
  }, [fields, errors, setField, rhf]);

  // ─── watch all values (for deps/rendering) ─────────────────────────────
  const values = rhf.watch();

  // ─── Flat errors map ────────────────────────────────────────────────────
  const flatErrors = useMemo(() => {
    const result = {};
    for (const [key, err] of Object.entries(errors)) {
      if (err?.message) result[key] = err.message;
    }
    return result;
  }, [errors]);

  return {
    // State
    values,
    errors: flatErrors,
    touched: touchedFields,
    isDirty,
    isSubmitting,

    // Setters
    setField,
    setFields,
    getField,
    setError,
    clearErrors,

    // Actions
    validate,
    reset,
    submit,

    // Helpers
    registerRef,
    fieldProps,

    // Expose RHF for advanced usage
    _rhf: rhf,
  };
}
