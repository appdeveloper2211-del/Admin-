import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Info,
  Search,
  ShieldBan,
  X,
  XCircle,
} from 'lucide-react';

export const PageHeader: React.FC<{
  title: string;
  subtitle: string;
  meta?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, meta, actions }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--sp-border-subtle)] pb-5 mb-6">
    <div className="min-w-0">
      {meta && (
        <p className="text-xs font-medium text-[var(--sp-accent)] mb-1.5 tracking-wide">
          {meta}
        </p>
      )}
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--sp-text)]">
        {title}
      </h1>
      <p className="text-sm text-[var(--sp-muted)] mt-1 max-w-2xl">{subtitle}</p>
    </div>
    {actions && <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>}
  </div>
);

export const MetricCard: React.FC<{
  label: string;
  value: string;
  delta?: string;
  trend?: 'up' | 'down' | 'neutral';
  hint?: string;
  gold?: boolean;
}> = ({ label, value, delta, trend = 'neutral', hint, gold = false }) => (
  <div className="sp-card sp-card-hover rounded-xl p-4 sm:p-5 flex flex-col justify-between min-h-[112px]">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-medium text-[var(--sp-muted)]">{label}</span>
      {delta && (
        <span
          className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums whitespace-nowrap ${
            trend === 'up'
              ? 'text-emerald-400'
              : trend === 'down'
              ? 'text-rose-400'
              : 'text-[var(--sp-muted)]'
          }`}
        >
          {trend === 'up' && <ArrowUp className="w-3 h-3" />}
          {trend === 'down' && <ArrowDown className="w-3 h-3" />}
          {delta}
        </span>
      )}
    </div>
    <div className="mt-3">
      <div
        className={`text-2xl font-semibold font-mono-tabular tracking-tight ${
          gold ? 'text-[var(--sp-accent)]' : 'text-[var(--sp-text)]'
        }`}
      >
        {value}
      </div>
      {hint && <p className="text-xs text-[var(--sp-muted)] mt-1 truncate">{hint}</p>}
    </div>
  </div>
);

export const StatusText: React.FC<{
  label: string;
  tone?: 'success' | 'danger' | 'warning' | 'gold' | 'muted' | 'info';
}> = ({ label, tone = 'muted' }) => {
  const styles = {
    success: 'text-emerald-400',
    danger: 'text-rose-400',
    warning: 'text-amber-400',
    gold: 'text-[var(--sp-accent)]',
    info: 'text-sky-400',
    muted: 'text-[var(--sp-muted)]',
  }[tone];

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'danger'
      ? XCircle
      : tone === 'warning'
      ? AlertTriangle
      : tone === 'gold'
      ? ShieldBan
      : tone === 'info'
      ? Info
      : Clock;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${styles}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export const FilterTabs: React.FC<{
  tabs: { id: string; label: string; count?: number }[];
  active: string;
  onChange: (id: string) => void;
}> = ({ tabs, active, onChange }) => (
  <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] overflow-x-auto sp-scrollbar max-w-full">
    {tabs.map((tab) => {
      const isActive = tab.id === active;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
            isActive
              ? 'bg-[var(--sp-primary)] text-white shadow-sm'
              : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-white/5'
          }`}
        >
          {tab.label}
          {typeof tab.count === 'number' && (
            <span className={`ml-1.5 tabular-nums ${isActive ? 'text-white/85' : 'text-[var(--sp-muted)]/75'}`}>
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export const SearchInput: React.FC<{
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ value, onChange, placeholder = 'Search...', className = '' }) => (
  <div className={`relative ${className}`}>
    <Search
      className="w-4 h-4 text-[var(--sp-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
      aria-hidden="true"
    />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="sp-input w-full rounded-lg pl-9 pr-3 py-2 text-sm min-h-[40px]"
    />
  </div>
);

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (val: boolean) => void;
  label?: string;
  disabled?: boolean;
}> = ({ checked, onChange, label, disabled = false }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label ?? 'Toggle'}
    disabled={disabled}
    onClick={() => !disabled && onChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sp-primary)] ${
      disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
    } ${
      checked
        ? 'bg-[var(--sp-primary)] border-[var(--sp-primary)]'
        : 'bg-[var(--sp-bg)] border-[var(--sp-border)]'
    }`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

export const AvatarImage: React.FC<{
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  goldRing?: boolean;
}> = ({ src, name, size = 'md', goldRing = false }) => {
  const [failed, setFailed] = useState(false);
  const dims = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-16 h-16 text-base',
  }[size];
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div
      className={`${dims} rounded-full shrink-0 overflow-hidden flex items-center justify-center font-semibold bg-gradient-to-br from-[var(--sp-grad-from)] to-[var(--sp-surface)] text-[var(--sp-text)] border ${
        goldRing ? 'border-[var(--sp-accent)]' : 'border-[var(--sp-border)]'
      }`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials || 'SP'}</span>
      )}
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  width?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, width = 'md', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!open) return null;

  const maxW = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  }[width];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`sp-card w-full ${maxW} rounded-xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--sp-border-subtle)] shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--sp-text)]">{title}</h2>
            {subtitle && <p className="text-xs text-[var(--sp-muted)] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-white/5 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto sp-scrollbar">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
}> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = true,
}) => (
  <Modal open={open} onClose={onClose} title={title} width="sm">
    <p className="text-sm text-[var(--sp-muted)] leading-relaxed">{description}</p>
    <p className="text-xs text-[var(--sp-accent)] mt-3">
      Production safeguard: write actions remain disabled until the corresponding Railway route and payload schema are verified.
    </p>
    <div className="flex items-center justify-end gap-2.5 mt-6">
      <button
        type="button"
        onClick={onClose}
        className="sp-btn-ghost px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={() => {
          onConfirm();
          onClose();
        }}
        className={`px-4 py-2 rounded-lg text-sm font-medium min-h-[40px] transition-colors ${
          destructive
            ? 'bg-rose-600 hover:bg-rose-500 text-white'
            : 'sp-btn-primary'
        }`}
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="py-12 px-6 text-center flex flex-col items-center justify-center">
    <div className="w-11 h-11 rounded-full bg-[var(--sp-surface)] border border-[var(--sp-border)] flex items-center justify-center mb-3 text-[var(--sp-muted)]">
      <Search className="w-5 h-5" />
    </div>
    <h3 className="text-base font-medium text-[var(--sp-text)]">{title}</h3>
    <p className="text-sm text-[var(--sp-muted)] mt-1 max-w-sm">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="sp-btn-primary mt-4 px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export interface TableColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T extends { id?: string }>({
  rows,
  columns,
  loading = false,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search query or active filters.',
  onResetFilters,
  onRowClick,
}: {
  rows: T[];
  columns: TableColumn<T>[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
  onRowClick?: (row: T) => void;
}) {
  if (loading) {
    return (
      <div className="divide-y divide-[var(--sp-border-subtle)]">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 px-4 flex items-center gap-4 animate-pulse">
            <div className="h-3 w-1/4 rounded bg-white/10" />
            <div className="h-3 w-1/5 rounded bg-white/10" />
            <div className="h-3 w-1/6 rounded bg-white/10 ml-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onResetFilters ? 'Reset Filters' : undefined}
        onAction={onResetFilters}
      />
    );
  }

  return (
    <div className="overflow-x-auto sp-scrollbar">
      <table className="w-full text-left border-collapse min-w-[680px]">
        <thead>
          <tr className="border-b border-[var(--sp-border-subtle)] text-xs font-medium text-[var(--sp-muted)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-3 px-4 font-medium whitespace-nowrap ${
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left'
                } ${col.className ?? ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--sp-border-subtle)] text-sm">
          {rows.map((row, idx) => (
            <tr
              key={row.id ?? idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`transition-colors hover:bg-white/[0.03] ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3 px-4 align-middle ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  } ${col.className ?? ''}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const FieldLabel: React.FC<{ label: string; hint?: string }> = ({ label, hint }) => (
  <div className="mb-1.5 flex items-center justify-between gap-2">
    <label className="text-xs font-medium text-[var(--sp-muted)]">{label}</label>
    {hint && <span className="text-[11px] text-[var(--sp-muted)]/75">{hint}</span>}
  </div>
);

export const ToastStack: React.FC<{
  toasts: { id: string; title: string; detail?: string; tone: 'success' | 'info' | 'warning' | 'danger' }[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-[320px] max-w-[calc(100vw-2rem)]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="sp-card rounded-xl p-3.5 shadow-2xl flex items-start gap-3 border border-[var(--sp-border)]"
        >
          <div className="shrink-0 mt-0.5">
            {t.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            {t.tone === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
            {t.tone === 'danger' && <XCircle className="w-4 h-4 text-rose-400" />}
            {t.tone === 'info' && <Info className="w-4 h-4 text-[var(--sp-accent)]" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[var(--sp-text)]">{t.title}</p>
            {t.detail && <p className="text-xs text-[var(--sp-muted)] mt-0.5">{t.detail}</p>}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(t.id)}
            className="text-[var(--sp-muted)] hover:text-[var(--sp-text)] shrink-0 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
