import { useCallback, useEffect, useRef, useMemo } from 'react';

/**
 * useFieldDependencies — conditional visibility, enable/disable, and cascading.
 *
 * @param {Object} options
 * @param {Object} options.dependencies - The dependencies graph from parseSchema
 * @param {Object} options.values - Current form values
 * @param {Function} options.setField - setField from useForm
 * @param {Function} [options.onCascadeChange] - Callback when a cascading source field changes
 * @returns {Object} { isVisible, isDisabled }
 */
export function useFieldDependencies({
  dependencies = {},
  values = {},
  setField,
  onCascadeChange,
}) {
  const prevValuesRef = useRef(values);

  // Track which fields we've already auto-cleared to avoid loops
  const clearedRef = useRef(new Set());

  // ─── Visibility ─────────────────────────────────────────────────────────────
  const visibilityCache = useMemo(() => {
    const cache = {};
    for (const [fieldName, dep] of Object.entries(dependencies)) {
      if (dep.visibility) {
        const { sourceField, visibleOn } = dep.visibility;
        const sourceValue = values[sourceField];

        if (visibleOn !== undefined) {
          cache[fieldName] = sourceValue === visibleOn;
        } else {
          // Truthy check
          cache[fieldName] = !!sourceValue;
        }
      }
    }
    return cache;
  }, [dependencies, values]);

  const isVisible = useCallback((fieldName) => {
    if (fieldName in visibilityCache) return visibilityCache[fieldName];
    return true; // visible by default
  }, [visibilityCache]);

  // ─── Disabled state ─────────────────────────────────────────────────────────
  const disabledCache = useMemo(() => {
    const cache = {};
    for (const [fieldName, dep] of Object.entries(dependencies)) {
      if (dep.disabled) {
        const { sourceField, disableOnValue } = dep.disabled;
        const sourceValue = values[sourceField];

        if (disableOnValue !== undefined) {
          cache[fieldName] = sourceValue === disableOnValue;
        } else {
          cache[fieldName] = !!sourceValue;
        }
      }

      if (dep.enabled) {
        const { sourceField, disableOnValue } = dep.enabled;
        const sourceValue = values[sourceField];

        if (disableOnValue !== undefined) {
          // Disabled when source value matches
          cache[fieldName] = sourceValue === disableOnValue;
        } else {
          // Disabled when source is falsy
          cache[fieldName] = !sourceValue;
        }
      }
    }
    return cache;
  }, [dependencies, values]);

  const isDisabled = useCallback((fieldName) => {
    if (fieldName in disabledCache) return disabledCache[fieldName];
    return false; // enabled by default
  }, [disabledCache]);

  // ─── Auto-clear hidden fields ───────────────────────────────────────────────
  useEffect(() => {
    for (const [fieldName, visible] of Object.entries(visibilityCache)) {
      if (!visible && values[fieldName] && !clearedRef.current.has(fieldName)) {
        clearedRef.current.add(fieldName);
        setField(fieldName, '');
      } else if (visible) {
        clearedRef.current.delete(fieldName);
      }
    }
  }, [visibilityCache, values, setField]);

  // ─── Cascading dropdown detection ──────────────────────────────────────────
  useEffect(() => {
    const prev = prevValuesRef.current;
    prevValuesRef.current = values;

    for (const [fieldName, dep] of Object.entries(dependencies)) {
      if (dep.cascade?.referenceField) {
        const refFields = dep.cascade.referenceField;
        const sourceFieldName = Array.isArray(refFields) ? refFields[0] : refFields;

        if (prev[sourceFieldName] !== values[sourceFieldName]) {
          // Source changed: clear the dependent field and notify
          if (values[fieldName]) {
            setField(fieldName, '');
          }
          onCascadeChange?.(fieldName, sourceFieldName, values[sourceFieldName]);
        }
      }
    }
  }, [values, dependencies, setField, onCascadeChange]);

  return { isVisible, isDisabled };
}
