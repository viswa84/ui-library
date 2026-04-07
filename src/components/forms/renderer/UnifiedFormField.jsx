import { useRef } from 'react';
import { Input, Textarea } from '../../ui/Input';
import { Select, MultiSelect } from '../../ui/Select';
import { Button } from '../../ui/Button';
import { EntityPicker } from './EntityPicker';
import { getFieldRenderer } from './fieldRegistry';
import { Search, Upload } from 'lucide-react';

/**
 * MaskedInput — simple masked input for patterns like Aadhaar (9999-9999-9999).
 */
function MaskedInput({ label, value, onChange, mask, error, required, disabled, size }) {
  const handleChange = (e) => {
    let raw = e.target.value.replace(/[^0-9a-zA-Z]/g, '');
    if (!mask) { onChange(raw); return; }
    let result = '';
    let rawIdx = 0;
    for (let i = 0; i < mask.length && rawIdx < raw.length; i++) {
      if (mask[i] === '9' || mask[i] === 'A' || mask[i] === '*') {
        result += raw[rawIdx++];
      } else {
        result += mask[i];
      }
    }
    onChange(result);
  };

  return (
    <Input
      label={label}
      value={value || ''}
      onChange={handleChange}
      placeholder={mask || ''}
      error={error}
      required={required}
      disabled={disabled}
      size={size}
    />
  );
}

/**
 * RadioGroup — renders radio buttons for a field.
 */
function RadioGroup({ label, value, onChange, options, required, disabled }) {
  const opt1 = options?.option1 || 'Yes';
  const opt2 = options?.option2 || 'No';

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
          <input type="radio" checked={value === opt1 || value === true} onChange={() => onChange(opt1)} disabled={disabled} className="accent-primary-600" />
          {opt1}
        </label>
        <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
          <input type="radio" checked={value === opt2 || value === false} onChange={() => onChange(opt2)} disabled={disabled} className="accent-primary-600" />
          {opt2}
        </label>
      </div>
    </div>
  );
}

/**
 * CheckboxField — labeled checkbox.
 */
function CheckboxField({ label, value, onChange, disabled }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer py-1">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} disabled={disabled} className="w-3.5 h-3.5 rounded border-slate-300 accent-primary-600" />
      <span className="text-xs text-slate-700">{label}</span>
    </label>
  );
}

/**
 * ApiButtonInput — input with a "Go" button that triggers an API call.
 */
function ApiButtonInput({ label, value, onChange, error, required, disabled, config, onApiCall, size }) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="flex gap-1.5">
        <Input value={value || ''} onChange={(e) => onChange(e.target.value)} error={error} disabled={disabled} size={size} className="flex-1" />
        <Button size={size || 'sm'} variant="primary" onClick={() => onApiCall?.(config, value)} disabled={disabled || !value}>
          Go
        </Button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

/**
 * DocumentField — a compact file upload row (same as regular input, no separate section needed).
 */
function DocumentField({ label, value, onChange, disabled }) {
  const inputRef = useRef(null);
  const hasFile = !!value;

  return (
    <div className="flex items-center gap-2.5 py-1.5 border-b border-slate-100 last:border-0 group">
      {/* Status dot */}
      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${hasFile ? 'bg-emerald-500' : 'bg-slate-300'}`} />

      {/* Label */}
      <span className={`flex-1 text-xs ${hasFile ? 'text-slate-700' : 'text-slate-500'}`}>{label}</span>

      {hasFile ? (
        <div className="flex items-center gap-0.5">
          <span className="text-[10px] text-emerald-600 mr-1">Uploaded</span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="w-5 h-5 rounded flex items-center justify-center text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
          >
            <span className="text-xs">×</span>
          </button>
        </div>
      ) : (
        <>
          <input ref={inputRef} type="file" className="hidden" onChange={(e) => onChange(e.target.files?.[0] || true)} disabled={disabled} />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:bg-primary-50 hover:text-primary-600 transition-colors"
          >
            <Upload size={12} />
          </button>
        </>
      )}
    </div>
  );
}

/**
 * UnifiedFormField — maps a single normalized field config to the correct UI component.
 *
 * @param {Object} props
 * @param {Object} props.config - Normalized field config from parseSchema
 * @param {*} props.value - Current field value
 * @param {Function} props.onChange - (newValue) => void
 * @param {string} [props.error] - Error message
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.required]
 * @param {string} [props.size='sm']
 * @param {Array} [props.asyncOptions] - Pre-loaded options for EntityPicker
 * @param {boolean} [props.asyncLoading] - Loading state for async fields
 * @param {Function} [props.onAsyncSearch] - Search callback for EntityPicker
 * @param {Function} [props.onApiCall] - Callback for api-button-input
 * @param {Function} [props.onEntityAdd] - Callback to open Add modal from EntityPicker
 * @param {Function} [props.onEntityEdit] - Callback to open Edit modal from EntityPicker
 * @param {Function} [props.onEntityView] - Callback to open View modal from EntityPicker
 */
export function UnifiedFormField({
  config,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  size = 'sm',
  asyncOptions,
  asyncLoading,
  onAsyncSearch,
  onApiCall,
  onEntityAdd,
  onEntityEdit,
  onEntityView,
}) {
  const { fieldType, label, additionalInfo = {} } = config;

  // 1. Check custom registry first
  const CustomRenderer = getFieldRenderer(fieldType);
  if (CustomRenderer) {
    return (
      <CustomRenderer
        config={config} value={value} onChange={onChange}
        error={error} disabled={disabled} required={required} size={size}
        asyncOptions={asyncOptions} asyncLoading={asyncLoading}
        onAsyncSearch={onAsyncSearch} onApiCall={onApiCall}
        onEntityAdd={onEntityAdd} onEntityEdit={onEntityEdit} onEntityView={onEntityView}
      />
    );
  }

  // 2. Built-in types
  switch (fieldType) {
    case 'text':
      return (
        <Input label={label} value={value ?? ''} size={size}
          onChange={(e) => onChange(e.target.value)}
          error={error} required={required} disabled={disabled}
          autoFocus={config.autoFocus} maxLength={additionalInfo.max}
        />
      );

    case 'textarea':
      return (
        <Textarea label={label} value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          error={error} required={required} disabled={disabled} rows={3}
        />
      );

    case 'number':
      return (
        <Input label={label} value={value ?? ''} size={size} type="number"
          onChange={(e) => onChange(e.target.value === '' ? '' : e.target.value)}
          error={error} required={required} disabled={disabled}
          min={additionalInfo.min} max={additionalInfo.max} autoFocus={config.autoFocus}
        />
      );

    case 'select':
      return (
        <Select label={label} options={config.dropdownContent || []}
          value={value} onChange={onChange}
          error={error} required={required} disabled={disabled}
          size={size} clearable
        />
      );

    case 'multi-select':
      return (
        <MultiSelect label={label} options={config.dropdownContent || []}
          value={value || []} onChange={onChange}
          error={error} required={required} disabled={disabled}
        />
      );

    case 'checkbox':
      return <CheckboxField label={label} value={value} onChange={onChange} disabled={disabled} />;

    case 'date':
      return (
        <Input label={label} value={value ?? ''} size={size} type="date"
          onChange={(e) => onChange(e.target.value)}
          error={error} required={required} disabled={disabled}
        />
      );

    case 'time':
      return (
        <Input label={label} value={value ?? ''} size={size} type="time"
          onChange={(e) => onChange(e.target.value)}
          error={error} required={required} disabled={disabled}
        />
      );

    case 'radio':
      return (
        <RadioGroup label={label} value={value} onChange={onChange} disabled={disabled}
          options={config.radioOptions} required={required}
        />
      );

    case 'async-search-select':
      return (
        <EntityPicker
          label={label}
          value={value}
          onChange={onChange}
          data={asyncOptions || []}
          loading={asyncLoading}
          onSearch={onAsyncSearch}
          onAdd={onEntityAdd}
          onEdit={onEntityEdit}
          onView={onEntityView}
          displayKey={additionalInfo.displayKey || 'Search_Value'}
          error={error}
          required={required}
          disabled={disabled}
          size={size}
        />
      );

    case 'masked-input':
      return (
        <MaskedInput label={label} value={value} onChange={onChange}
          mask={config.mask || additionalInfo.mask}
          error={error} required={required} disabled={disabled} size={size}
        />
      );

    case 'api-button-input':
      return (
        <ApiButtonInput label={label} value={value} onChange={onChange}
          error={error} required={required} disabled={disabled}
          config={config} onApiCall={onApiCall} size={size}
        />
      );

    case 'document':
      return <DocumentField label={label} value={value} onChange={onChange} disabled={disabled} />;

    case 'google-places':
      return (
        <Input label={label} value={value ?? ''} size={size}
          onChange={(e) => onChange(e.target.value)}
          error={error} required={required} disabled={disabled}
          iconLeft={<Search size={14} />} placeholder="Search location..."
        />
      );

    default:
      return (
        <Input label={label} value={value ?? ''} size={size}
          onChange={(e) => onChange(e.target.value)}
          error={error} required={required} disabled={disabled}
        />
      );
  }
}
