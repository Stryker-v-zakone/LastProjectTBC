import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'იტვირთება...', className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 py-12 text-slate-600 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function SkeletonCards({ count = 4, className = '' }) {
  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-9 w-9 rounded-xl bg-slate-200" />
          </div>
          <div className="mb-2 h-7 w-28 rounded bg-slate-200" />
          <div className="h-2.5 w-full rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonList({ rows = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-slate-200" />
            <div className="space-y-2">
              <div className="h-4 w-44 rounded bg-slate-200" />
              <div className="h-3 w-28 rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-6 w-20 rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
