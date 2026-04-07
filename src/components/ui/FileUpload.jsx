import { useState, useRef } from 'react';
import { Upload, X, File, FileText, Image, CheckCircle, AlertCircle, Eye } from 'lucide-react';

function FileIcon({ name }) {
  const ext = name?.split('.').pop()?.toLowerCase();
  if (['jpg','jpeg','png','gif','svg','webp'].includes(ext)) return <Image size={16} className="text-blue-500" />;
  if (['pdf'].includes(ext)) return <FileText size={16} className="text-red-500" />;
  if (['xls','xlsx','csv'].includes(ext)) return <FileText size={16} className="text-green-600" />;
  return <File size={16} className="text-slate-400" />;
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function FileUpload({
  label,
  multiple = false,
  accept,
  maxSize, // bytes
  onChange,
  className = '',
}) {
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const addFiles = (newFiles) => {
    const arr = Array.from(newFiles).map(f => ({
      file: f,
      id: Math.random().toString(36).slice(2),
      name: f.name,
      size: f.size,
      progress: 0,
      status: maxSize && f.size > maxSize ? 'error' : 'uploading',
      error: maxSize && f.size > maxSize ? `Exceeds ${formatSize(maxSize)} limit` : null,
      preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
    }));
    const updated = multiple ? [...files, ...arr] : arr;
    setFiles(updated);
    onChange?.(updated.map(f => f.file));

    // Simulate upload progress
    arr.forEach(item => {
      if (item.status === 'error') return;
      let prog = 0;
      const iv = setInterval(() => {
        prog += Math.random() * 30;
        if (prog >= 100) {
          prog = 100;
          clearInterval(iv);
          setFiles(p => p.map(f => f.id === item.id ? { ...f, progress: 100, status: 'done' } : f));
        } else {
          setFiles(p => p.map(f => f.id === item.id ? { ...f, progress: Math.round(prog) } : f));
        }
      }, 300);
    });
  };

  const remove = (id) => {
    setFiles(p => p.filter(f => f.id !== id));
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-all ${dragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50'}`}
      >
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${dragging ? 'bg-primary-100' : 'bg-slate-100'}`}>
          <Upload size={22} className={dragging ? 'text-primary-600' : 'text-slate-400'} />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-slate-700">Drop files here or <span className="text-primary-600">browse</span></p>
          <p className="text-xs text-slate-400 mt-1">
            {accept ? `Supported: ${accept}` : 'Any file type supported'}
            {maxSize ? ` · Max ${formatSize(maxSize)}` : ''}
          </p>
        </div>
        <input ref={inputRef} type="file" multiple={multiple} accept={accept} className="hidden" onChange={e => addFiles(e.target.files)} />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="flex flex-col gap-2">
          {files.map(f => (
            <div key={f.id} className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-lg">
              {f.preview ? (
                <img src={f.preview} alt={f.name} className="w-10 h-10 rounded object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 bg-slate-100 rounded flex items-center justify-center flex-shrink-0">
                  <FileIcon name={f.name} />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-700 truncate">{f.name}</p>
                <p className="text-xs text-slate-400">{formatSize(f.size)}</p>
                {f.status === 'uploading' && (
                  <div className="mt-1.5 h-1 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${f.progress}%` }} />
                  </div>
                )}
                {f.error && <p className="text-xs text-red-500 mt-0.5">{f.error}</p>}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {f.status === 'done' && <CheckCircle size={16} className="text-emerald-500" />}
                {f.status === 'error' && <AlertCircle size={16} className="text-red-500" />}
                <button onClick={() => remove(f.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Document row (for CN form document list)
export function DocumentRow({ label, status = 'pending', onUpload, onView, onRemove }) {
  const inputRef = useRef(null);
  const isUploaded = status === 'uploaded';
  const isRequired = status === 'required';

  return (
    <div className="flex items-center gap-2.5 py-2 border-b border-slate-100 last:border-0 group">
      {/* Status dot */}
      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-px ${isUploaded ? 'bg-emerald-500' : isRequired ? 'bg-amber-400' : 'bg-slate-300'}`} />

      {/* Label */}
      <span className={`flex-1 text-xs ${isUploaded ? 'text-slate-700' : 'text-slate-500'}`}>{label}</span>

      {/* Uploaded: eye + remove icons */}
      {isUploaded ? (
        <div className="flex items-center gap-0.5">
          <button
            onClick={onView}
            title="View document"
            className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:bg-sky-50 hover:text-sky-600 transition-colors"
          >
            <Eye size={13} />
          </button>
          <button
            onClick={onRemove}
            title="Remove"
            className="w-6 h-6 rounded flex items-center justify-center text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        /* Not uploaded: upload icon */
        <>
          <input ref={inputRef} type="file" className="hidden" onChange={onUpload} />
          <button
            onClick={() => inputRef.current?.click()}
            title="Upload document"
            className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:bg-primary-50 hover:text-primary-600 transition-colors"
          >
            <Upload size={13} />
          </button>
        </>
      )}
    </div>
  );
}
