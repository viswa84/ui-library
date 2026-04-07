import { FormSection } from '../FormSection';
import { UnifiedFormField } from './UnifiedFormField';
import { SideBySideRow } from './SideBySideRow';

/**
 * Renders a list of fields/groups for a section.
 */
function RenderFieldList({ layout, fields, form, deps, size, fetcher, onApiCall, onEntityAdd, onEntityEdit, onEntityView }) {
  return (
    <div className="flex flex-col gap-3">
      {layout.map((item, idx) => {
        // Side-by-side group
        if (typeof item === 'object' && item.type === 'sideBySide') {
          const visibleFields = item.fields.filter(name => !deps || deps.isVisible(name));
          if (visibleFields.length === 0) return null;

          return (
            <SideBySideRow key={idx} columns={visibleFields.length} label={item.label}>
              {visibleFields.map(fieldName => {
                const config = fields[fieldName];
                if (!config) return null;
                const props = form.fieldProps(fieldName);
                return (
                  <div key={fieldName} ref={form.registerRef(fieldName)}>
                    <UnifiedFormField
                      config={config}
                      {...props}
                      disabled={props.disabled || (deps?.isDisabled(fieldName) ?? false)}
                      size={size}
                      onApiCall={onApiCall}
                      onEntityAdd={onEntityAdd ? (selectCallback) => onEntityAdd(config, selectCallback) : undefined}
                      onEntityEdit={onEntityEdit ? (entity) => onEntityEdit(config, entity) : undefined}
                      onEntityView={onEntityView ? (entity) => onEntityView(config, entity) : undefined}
                    />
                  </div>
                );
              })}
            </SideBySideRow>
          );
        }

        // Single field (string = field name)
        if (typeof item === 'string') {
          const config = fields[item];
          if (!config) return null;
          if (deps && !deps.isVisible(item)) return null;

          const props = form.fieldProps(item);
          const viewCb = onEntityView ? (entity) => onEntityView(config, entity) : undefined;
          return (
            <div key={item} ref={form.registerRef(item)}>
              <UnifiedFormField
                config={config}
                {...props}
                disabled={props.disabled || (deps?.isDisabled(item) ?? false)}
                size={size}
                onApiCall={onApiCall}
                onEntityAdd={onEntityAdd ? (selectCallback) => onEntityAdd(config, selectCallback) : undefined}
                onEntityEdit={onEntityEdit ? (entity) => onEntityEdit(config, entity) : undefined}
                onEntityView={viewCb}
              />
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}

/**
 * Renders a single section with its title and fields.
 * Document sections now render normally — each document field is type 'document'
 * in UnifiedFormField and renders as a compact upload row.
 */
function RenderSection({ section, fields, form, deps, size, fetcher, onApiCall, onEntityAdd, onEntityEdit, onEntityView, collapsible }) {
  return (
    <FormSection title={formatSectionTitle(section.name)} collapsible={collapsible}>
      <RenderFieldList
        layout={section.layout}
        fields={fields}
        form={form}
        deps={deps}
        size={size}
        fetcher={fetcher}
        onApiCall={onApiCall}
        onEntityAdd={onEntityAdd}
        onEntityEdit={onEntityEdit}
        onEntityView={onEntityView}
      />
    </FormSection>
  );
}

/**
 * DynamicFormRenderer — takes a parsed schema and renders the complete form layout.
 *
 * Supports:
 * - Simple single-column forms
 * - Complex multi-column forms (ParentVerticalSection pattern)
 * - Side-by-side field groups
 * - Document upload fields (as regular field type, no separate section)
 * - EntityPicker fields with F5/F6/Add/Edit
 * - Conditional visibility/disable via deps
 *
 * @param {Object} props
 * @param {Object} props.schema - NormalizedFormConfig from parseSchema
 * @param {Object} props.form - Return value of useForm()
 * @param {Object} [props.deps] - Return value of useFieldDependencies()
 * @param {Function} [props.fetcher] - Async fetcher for EntityPicker fields
 * @param {Function} [props.onApiCall] - Callback for api-button-input fields
 * @param {Function} [props.onEntityAdd] - (fieldConfig) => void — open Add modal for entity field
 * @param {Function} [props.onEntityEdit] - (fieldConfig, entity) => void — open Edit modal
 * @param {Function} [props.onEntityView] - (fieldConfig, entity) => void — open View modal
 * @param {string} [props.size='sm']
 * @param {string} [props.className]
 * @param {boolean} [props.collapsible=false]
 */
export function DynamicFormRenderer({
  schema,
  form,
  deps,
  fetcher,
  onApiCall,
  onEntityAdd,
  onEntityEdit,
  onEntityView,
  size = 'sm',
  className = '',
  collapsible = false,
}) {
  if (!schema) return null;

  const { fields, sections, columns } = schema;

  // ─── Multi-column layout ─────────────────────────────────────────────────
  if (columns) {
    return (
      <div className={`grid gap-4 ${getGridCols(columns.length)} ${className}`}>
        {columns.map((column, colIdx) => (
          <div
            key={column.name || colIdx}
            className={`flex flex-col gap-3 ${colIdx > 0 ? 'border-l border-slate-200 pl-4' : ''}`}
          >
            {column.sections.map((section) => (
              <RenderSection
                key={section.id || section.name}
                section={section}
                fields={fields}
                form={form}
                deps={deps}
                size={size}
                fetcher={fetcher}
                onApiCall={onApiCall}
                onEntityAdd={onEntityAdd}
                onEntityEdit={onEntityEdit}
                onEntityView={onEntityView}
                collapsible={collapsible}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  // ─── Simple single-column layout ─────────────────────────────────────────
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {sections.map((section) => (
        <RenderSection
          key={section.id || section.name}
          section={section}
          fields={fields}
          form={form}
          deps={deps}
          size={size}
          fetcher={fetcher}
          onApiCall={onApiCall}
          onEntityAdd={onEntityAdd}
          onEntityEdit={onEntityEdit}
          onEntityView={onEntityView}
          collapsible={collapsible}
        />
      ))}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatSectionTitle(name) {
  return name
    .replace(/^Parent(Vertical)?Section\d*$/i, '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim() || name;
}

function getGridCols(count) {
  switch (count) {
    case 1: return 'grid-cols-1';
    case 2: return 'grid-cols-2';
    case 3: return 'grid-cols-3';
    case 4: return 'grid-cols-4';
    default: return `grid-cols-${count}`;
  }
}
