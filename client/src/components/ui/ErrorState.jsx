import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorState({
  title = 'მონაცემების ჩატვირთვა ვერ მოხერხდა',
  message = 'გთხოვთ შეამოწმოთ კავშირი და სცადოთ თავიდან.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-10 text-center"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
        >
          <RefreshCw className="h-4 w-4" />
          ხელახლა ცდა
        </button>
      )}
    </div>
  );
}
