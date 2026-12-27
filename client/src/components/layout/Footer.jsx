import { Leaf } from 'lucide-react';
import { TbcBadge } from '../ui/TbcBadge';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-1.5 sm:items-start">
          <div className="flex items-center gap-2 text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Leaf className="h-4 w-4" />
            </span>
            <span className="font-extrabold tracking-tight">
              Vita<span className="text-teal-700">Flow</span>
            </span>
          </div>
          <p className="text-center text-xs text-slate-500 sm:text-left">
            © {new Date().getFullYear()} VitaFlow — ჯანსაღი ცხოვრების წესის Full-Stack პლატფორმა
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 sm:items-end">
          <TbcBadge compact />
          <p className="text-[11px] text-slate-400">
            შექმნილია თიბისის განათლების პროგრამის ფარგლებში
          </p>
        </div>
      </div>
    </footer>
  );
}
