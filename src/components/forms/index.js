// ─── Schema Parsing ───────────────────────────────────────────────────────────
export { parseSchema } from './schema/parseSchema';
export { parseAdditionalInfo } from './schema/parseAdditionalInfo';
export { resolveFieldType } from './schema/fieldTypeMap';
export { buildValidators, runValidation, PATTERNS, required, minLength, maxLength, pattern } from './schema/validators';
export { buildZodSchema } from './schema/zodSchemaBuilder';

// ─── Hooks ────────────────────────────────────────────────────────────────────
export { useForm } from './hooks/useForm';
export { useFieldDependencies } from './hooks/useFieldDependencies';
export { useAsyncOptions } from './hooks/useAsyncOptions';

// ─── Renderers ────────────────────────────────────────────────────────────────
export { DynamicFormRenderer } from './renderer/DynamicFormRenderer';
export { UnifiedFormField } from './renderer/UnifiedFormField';
export { EntityPicker } from './renderer/EntityPicker';
export { SideBySideRow } from './renderer/SideBySideRow';
export { DocumentSection } from './renderer/DocumentSection';
export { registerFieldType, getFieldRenderer } from './renderer/fieldRegistry';

// ─── Integration ──────────────────────────────────────────────────────────────
export { CrudFormModal } from './CrudFormModal';

// ─── Existing (re-export) ─────────────────────────────────────────────────────
export { FormField } from './FormField';
export { FormSection } from './FormSection';
