import { DocumentRow } from '../../ui/FileUpload';

/**
 * DocumentSection — renders a list of document upload fields.
 * Each field config becomes a DocumentRow (upload/view/remove).
 */
export function DocumentSection({ fields, form }) {
  return (
    <div className="space-y-0">
      {fields.map((fieldName) => {
        const config = typeof fieldName === 'string' ? form._fields?.[fieldName] : fieldName;
        if (!config) return null;

        const name = config.name || fieldName;
        const value = form.values[name];

        return (
          <div key={name} ref={form.registerRef(name)}>
            <DocumentRow
              label={config.label || name}
              status={value ? 'uploaded' : 'pending'}
              onUpload={(e) => form.setField(name, e.target.files?.[0] || true)}
              onRemove={() => form.setField(name, null)}
              onView={() => {
                // Could open a preview modal — extensible via config
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
