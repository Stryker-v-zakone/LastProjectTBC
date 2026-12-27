export function TbcBadge({ className = '', compact = false }) {
  return (
    <a
      href="https://www.tbceducation.ge/"
      target="_blank"
      rel="noopener noreferrer"
      title="თიბისი განათლება — tbceducation.ge"
      className={`inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 shadow-xs transition hover:border-sky-300 hover:shadow-sm ${className}`}
    >
      <img
        src="/tbc-logo.svg"
        alt="თიბისი განათლება"
        className={compact ? 'h-7 w-auto' : 'h-8 w-auto'}
      />
    </a>
  );
}
