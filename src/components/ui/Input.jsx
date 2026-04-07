import { useState } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';

export function Input({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  success,
  disabled = false,
  readOnly = false,
  prefix,
  suffix,
  iconLeft,
  iconRight,
  helper,
  required = false,
  className = '',
  inputClassName = '',
  clearable = false,
  onClear,
  size = 'md',
  ...props
}) {
  const [showPwd, setShowPwd] = useState(false);

  const sizes = { xs: 'h-6 text-xs px-2', sm: 'h-7 text-xs px-2.5', md: 'h-8 text-sm px-3', lg: 'h-10 text-sm px-4' };
  const borderCls = error
    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
    : success
    ? 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-200'
    : 'border-slate-300 focus:border-primary-500 focus:ring-primary-100';

  const inputType = type === 'password' ? (showPwd ? 'text' : 'password') : type;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-0 h-full flex items-center pl-3 text-xs text-slate-500 border-r border-slate-200 pr-2 bg-slate-50 rounded-l-md pointer-events-none select-none">
            {prefix}
          </span>
        )}
        {iconLeft && (
          <span className="absolute left-2.5 text-slate-400 pointer-events-none flex items-center">
            {iconLeft}
          </span>
        )}
        <input
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          className={`w-full ${sizes[size]} rounded-md border bg-white ${borderCls} outline-none transition-all duration-150 focus:ring-2 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed read-only:bg-slate-50 read-only:cursor-default ${iconLeft ? 'pl-8' : prefix ? 'pl-16' : ''} ${iconRight || type === 'password' || clearable ? 'pr-8' : suffix ? 'pr-16' : ''} ${inputClassName}`}
          {...props}
        />
        {suffix && (
          <span className="absolute right-0 h-full flex items-center pr-3 pl-2 text-xs text-slate-500 border-l border-slate-200 bg-slate-50 rounded-r-md pointer-events-none select-none">
            {suffix}
          </span>
        )}
        {type === 'password' && (
          <button type="button" className="absolute right-2.5 text-slate-400 hover:text-slate-600" onClick={() => setShowPwd(p => !p)}>
            {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        )}
        {clearable && value && (
          <button type="button" className="absolute right-2.5 text-slate-400 hover:text-slate-600" onClick={onClear}>
            <X size={14} />
          </button>
        )}
        {iconRight && !clearable && type !== 'password' && (
          <span className="absolute right-2.5 text-slate-400 pointer-events-none flex items-center">
            {iconRight}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      {success && !error && <p className="text-xs text-emerald-600">{success}</p>}
      {helper && !error && !success && <p className="text-xs text-slate-400">{helper}</p>}
    </div>
  );
}

export function SearchInput({ placeholder = 'Search...', value, onChange, onClear, className = '', size = 'md' }) {
  return (
    <Input
      type="search"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      iconLeft={<Search size={14} />}
      clearable={!!value}
      onClear={onClear}
      size={size}
      className={className}
      inputClassName="[&::-webkit-search-cancel-button]:hidden"
    />
  );
}

export function Textarea({ label, placeholder, value, onChange, error, helper, required, rows = 3, className = '', disabled }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label className="text-xs font-medium text-slate-600">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className={`w-full text-sm px-3 py-2 rounded-md border resize-y ${error ? 'border-red-400 focus:border-red-500' : 'border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100'} outline-none transition-all duration-150 disabled:bg-slate-50 disabled:cursor-not-allowed`}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      {helper && !error && <p className="text-xs text-slate-400">{helper}</p>}
    </div>
  );
}
