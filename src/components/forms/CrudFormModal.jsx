import { useState, useMemo, useCallback } from 'react';
import { Modal, ConfirmModal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { parseSchema } from './schema/parseSchema';
import { useForm } from './hooks/useForm';
import { useFieldDependencies } from './hooks/useFieldDependencies';
import { DynamicFormRenderer } from './renderer/DynamicFormRenderer';
import { AlertTriangle } from 'lucide-react';

/**
 * CrudFormModal — complete form modal for CRUD operations.
 *
 * Wraps parseSchema + useForm + useFieldDependencies + DynamicFormRenderer
 * inside a Modal with Save / Save & Close / Cancel footer.
 *
 * For Delete/Lock/Confirm operations, renders a simplified confirmation dialog.
 *
 * @param {Object} props
 * @param {boolean} props.open
 * @param {Function} props.onClose
 * @param {string} props.title - Modal title
 * @param {string} [props.subtitle] - Modal subtitle (e.g. record ID)
 * @param {string} [props.size='xl'] - Modal size
 * @param {Object} props.schema - Raw API response or pre-parsed NormalizedFormConfig
 * @param {Object} [props.initialValues] - For edit mode
 * @param {Function} props.onSubmit - async (values) => void
 * @param {Function} [props.fetcher] - Async fetcher for InputDropForQuery fields
 * @param {Function} [props.onApiCall] - Callback for api-button-input fields
 * @param {React.ReactNode} [props.headerExtra] - Extra content in modal header
 * @param {React.ReactNode} [props.footerExtra] - Extra buttons before standard buttons
 * @param {boolean} [props.loading=false] - External loading state
 * @param {boolean} [props.confirmOnClose=true] - Show discard confirm on dirty close
 * @param {string} [props.mode='add'] - 'add' | 'edit' | 'delete' | 'lock' | 'confirm'
 * @param {string} [props.confirmMessage] - Message for confirm/delete mode
 * @param {React.ReactNode} [props.children] - Override form content entirely
 */
export function CrudFormModal({
  open,
  onClose,
  title,
  subtitle,
  size = 'xl',
  schema,
  initialValues,
  onSubmit,
  fetcher,
  onApiCall,
  headerExtra,
  footerExtra,
  loading = false,
  confirmOnClose = true,
  mode = 'add',
  confirmMessage,
  children,
}) {
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  // Parse schema — accept both raw API response and pre-parsed
  const parsedSchema = useMemo(() => {
    if (!schema) return null;
    // If already parsed (has fields map), use as-is
    if (schema.fields && typeof schema.fields === 'object' && !Array.isArray(schema.fields)) {
      return schema;
    }
    return parseSchema(schema);
  }, [schema]);

  // Form state
  const form = useForm({
    fields: parsedSchema?.fields || {},
    initialValues,
    onSubmit,
  });

  // Dependencies
  const deps = useFieldDependencies({
    dependencies: parsedSchema?.dependencies || {},
    values: form.values,
    setField: form.setField,
  });

  // ─── Close handling ─────────────────────────────────────────────────────
  const handleClose = useCallback(() => {
    if (confirmOnClose && form.isDirty && !isConfirmMode(mode)) {
      setShowDiscardConfirm(true);
    } else {
      onClose();
    }
  }, [confirmOnClose, form.isDirty, mode, onClose]);

  const handleDiscard = useCallback(() => {
    setShowDiscardConfirm(false);
    form.reset();
    onClose();
  }, [form, onClose]);

  // ─── Submit handlers ────────────────────────────────────────────────────
  const handleSave = useCallback(async () => {
    const valid = form.validate();
    if (!valid) return;
    await form.submit();
  }, [form]);

  const handleSaveAndClose = useCallback(async () => {
    const valid = form.validate();
    if (!valid) return;
    try {
      await form.submit();
      onClose();
    } catch {
      // submission error — don't close
    }
  }, [form, onClose]);

  const isLoading = loading || form.isSubmitting;

  // ─── Confirm/Delete mode ────────────────────────────────────────────────
  if (isConfirmMode(mode)) {
    return (
      <Modal open={open} onClose={onClose} title={title} size="sm">
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
            <AlertTriangle size={24} className="text-amber-600" />
          </div>
          <p className="text-sm text-slate-600 text-center">
            {confirmMessage || `Are you sure you want to ${mode} this record?`}
          </p>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            size="sm"
            variant={mode === 'delete' ? 'danger' : 'primary'}
            loading={isLoading}
            onClick={async () => { await onSubmit?.(form.values); onClose(); }}
          >
            Confirm {capitalize(mode)}
          </Button>
        </div>
      </Modal>
    );
  }

  // ─── Form footer ────────────────────────────────────────────────────────
  const footer = (
    <div className="flex items-center gap-2">
      {footerExtra}
      <div className="flex-1" />
      <Button size="sm" variant="primary" loading={isLoading} onClick={handleSave}>
        Save
      </Button>
      {mode === 'add' && (
        <Button size="sm" variant="success" loading={isLoading} onClick={handleSaveAndClose}>
          Save & Close
        </Button>
      )}
      {mode === 'edit' && (
        <Button size="sm" variant="success" loading={isLoading} onClick={handleSaveAndClose}>
          Save & Close
        </Button>
      )}
      <Button size="sm" variant="secondary" onClick={handleClose} disabled={isLoading}>
        Cancel
      </Button>
    </div>
  );

  // ─── Alert for validation errors ────────────────────────────────────────
  const hasErrors = Object.values(form.errors).some(Boolean);

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title={title}
        subtitle={subtitle}
        size={size}
        headerExtra={headerExtra}
        footer={footer}
      >
        {isLoading && (
          <div className="h-0.5 bg-primary-100 overflow-hidden mb-2 -mt-1 rounded">
            <div className="h-full bg-primary-500 animate-pulse w-1/2" />
          </div>
        )}

        {hasErrors && (
          <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-600">
            Please fill all mandatory fields marked with *
          </div>
        )}

        {children || (
          <DynamicFormRenderer
            schema={parsedSchema}
            form={form}
            deps={deps}
            fetcher={fetcher}
            onApiCall={onApiCall}
            size="sm"
          />
        )}
      </Modal>

      <ConfirmModal
        open={showDiscardConfirm}
        onClose={() => setShowDiscardConfirm(false)}
        onConfirm={handleDiscard}
        title="Discard Changes"
        message="You have unsaved changes. Are you sure you want to close?"
        confirmLabel="Discard"
        confirmVariant="danger"
      />
    </>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isConfirmMode(mode) {
  return ['delete', 'lock', 'unlock', 'confirm'].includes(mode);
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}
