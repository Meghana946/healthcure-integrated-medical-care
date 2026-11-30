import { X } from 'lucide-react';
import type { RiskCategory } from '@/types';

/** Small pill badge for Low / Moderate / Elevated categories. */
export function RiskBadge({ category }: { category: RiskCategory }) {
  const styles: Record<RiskCategory, string> = {
    Low: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    Moderate: 'bg-amber-50 text-amber-700 ring-amber-600/25',
    Elevated: 'bg-red-50 text-red-700 ring-red-600/20',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[category]}`}>
      {category}
    </span>
  );
}

/** Banner shown on assessment and prediction pages. */
export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex gap-3 rounded-lg border border-amber-200 bg-amber-50 ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}
      role="note"
    >
      <svg className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
      <p className="text-xs leading-relaxed text-amber-800">
        This is an educational prototype for demonstration only. It does not provide medical diagnosis,
        clinical accuracy, or validated predictions, and it is not a substitute for professional medical advice.
      </p>
    </div>
  );
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-14 text-sm text-slate-500">
      <svg className="h-5 w-5 animate-spin text-teal-600" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
      </svg>
      {label}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="mb-3 rounded-full bg-gray-100 p-3">
        <svg className="h-6 w-6 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6m0 0v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M2 13h4m12 0h4M8 17h8" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Lightweight toast with success / error variants. */
export function Toast({
  message,
  variant,
  onClose,
}: {
  message: string;
  variant: 'success' | 'error';
  onClose: () => void;
}) {
  const styles =
    variant === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-red-200 bg-red-50 text-red-800';
  return (
    <div
      role="status"
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-card-hover ${styles}`}
    >
      {message}
      <button onClick={onClose} className="ml-1 rounded p-0.5 hover:bg-black/5" aria-label="Dismiss">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
