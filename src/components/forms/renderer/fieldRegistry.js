/**
 * Extensible field type registry.
 * Consumers can register custom field renderers for new types.
 */

const registry = new Map();

/**
 * Register a React component as renderer for a field type key.
 * @param {string} typeKey - e.g. 'google-places', 'custom-widget'
 * @param {React.ComponentType} Component - Must accept { config, value, onChange, error, disabled, ...rest }
 */
export function registerFieldType(typeKey, Component) {
  registry.set(typeKey, Component);
}

/**
 * Look up a registered renderer by type key.
 * @param {string} typeKey
 * @returns {React.ComponentType|null}
 */
export function getFieldRenderer(typeKey) {
  return registry.get(typeKey) || null;
}

/**
 * Check if a type has a registered renderer.
 * @param {string} typeKey
 * @returns {boolean}
 */
export function hasFieldRenderer(typeKey) {
  return registry.has(typeKey);
}
