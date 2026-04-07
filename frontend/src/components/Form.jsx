import React from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export function Input({ label, error, type = 'text', required = false, onChange = null, ...props }) {
  const [showPassword, setShowPassword] = React.useState(false);
  const isPassword = type === 'password';

  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          type={isPassword && showPassword ? 'text' : type}
          onChange={onChange}
          className={`w-full px-4 py-2 rounded bg-slate-700 text-white border placeholder-gray-500 focus:outline-none focus:border-accent transition ${
            error ? 'border-danger' : 'border-slate-600'
          }`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-200 transition"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {error && (
        <div className="flex items-center gap-1 mt-2 text-danger text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}

export function Select({ label, error, required = false, options = [], onChange = null, ...props }) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <select
        onChange={onChange}
        className={`w-full px-4 py-2 rounded bg-slate-700 text-white border placeholder-gray-500 focus:outline-none focus:border-accent transition ${
          error ? 'border-danger' : 'border-slate-600'
        }`}
        {...props}
      >
        <option value="">Select an option...</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <div className="flex items-center gap-1 mt-2 text-danger text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}

export function TextArea({ label, error, required = false, onChange = null, ...props }) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <textarea
        onChange={onChange}
        className={`w-full px-4 py-2 rounded bg-slate-700 text-white border placeholder-gray-500 focus:outline-none focus:border-accent transition ${
          error ? 'border-danger' : 'border-slate-600'
        }`}
        {...props}
      />
      {error && (
        <div className="flex items-center gap-1 mt-2 text-danger text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}

export function Checkbox({ label, checked = false, onChange = null }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer mb-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 rounded accent-accent bg-slate-700 border-slate-600 cursor-pointer"
      />
      <span className="text-gray-300">{label}</span>
    </label>
  );
}

export function FileInput({ label, error, required = false, accept = '', onChange = null, ...props }) {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <input
        type="file"
        accept={accept}
        onChange={onChange}
        className={`w-full px-4 py-2 rounded bg-slate-700 text-white border placeholder-gray-500 focus:outline-none focus:border-accent transition ${
          error ? 'border-danger' : 'border-slate-600'
        }`}
        {...props}
      />
      {error && (
        <div className="flex items-center gap-1 mt-2 text-danger text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}

export function FormGroup({ children, className = '' }) {
  return <div className={`space-y-4 ${className}`}>{children}</div>;
}
