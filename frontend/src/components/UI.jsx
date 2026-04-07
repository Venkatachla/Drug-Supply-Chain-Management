import React from 'react';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

export function Loading({ size = 'md' }) {
  const sizeMap = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className="flex items-center justify-center">
      <div className={`${sizeMap[size]} animate-spin rounded-full border-t-2 border-accent`}></div>
    </div>
  );
}

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-secondary rounded-lg border border-slate-700 p-6 ${className}`}>
      {children}
    </div>
  );
}

export function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default: 'bg-slate-700 text-gray-200',
    success: 'bg-success/20 text-green-300 border border-success/30',
    warning: 'bg-warning/20 text-orange-300 border border-warning/30',
    error: 'bg-danger/20 text-red-300 border border-danger/30',
    info: 'bg-accent/20 text-accent/80 border border-accent/30',
  };

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

export function Alert({ title, message, variant = 'info', onClose = null }) {
  const variants = {
    info: { bg: 'bg-accent/20', border: 'border-accent/30', icon: Info, color: 'text-accent' },
    success: { bg: 'bg-success/20', border: 'border-success/30', icon: CheckCircle, color: 'text-success' },
    error: { bg: 'bg-danger/20', border: 'border-danger/30', icon: AlertCircle, color: 'text-danger' },
    warning: { bg: 'bg-warning/20', border: 'border-warning/30', icon: AlertCircle, color: 'text-warning' },
  };

  const config = variants[variant] || variants.info;
  const Icon = config.icon;

  return (
    <div className={`${config.bg} border ${config.border} rounded-lg p-4 flex gap-3`}>
      <Icon className={`w-5 h-5 flex-shrink-0 ${config.color} mt-0.5`} />
      <div className="flex-1">
        {title && <h3 className="font-semibold text-white mb-1">{title}</h3>}
        <p className="text-sm text-gray-200">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export function Button({ children, variant = 'primary', size = 'md', disabled = false, loading = false, onClick = null, className = '', ...props }) {
  const variants = {
    primary: 'bg-accent hover:bg-accent/80 text-primary',
    secondary: 'bg-secondary hover:bg-slate-700 text-gray-200 border border-slate-600',
    danger: 'bg-danger hover:bg-red-600 text-white',
    success: 'bg-success hover:bg-green-600 text-white',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${variants[variant]} ${sizes[size]} rounded font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${className}`}
      {...props}
    >
      {loading && <Loading size="sm" />}
      {children}
    </button>
  );
}

export function Modal({ title, children, onClose, footer = null }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
          >
            ✕
          </button>
        </div>
        <div className="mb-6">{children}</div>
        {footer && <div className="flex gap-3 justify-end">{footer}</div>}
      </Card>
    </div>
  );
}
