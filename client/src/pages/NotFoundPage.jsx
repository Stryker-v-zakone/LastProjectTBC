import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-6xl font-extrabold text-teal-700">404</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">გვერდი ვერ მოიძებნა</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        მისამართი, რომელსაც ეძებთ, არ არსებობს ან გადატანილია სხვაგან.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
      >
        <Home className="h-4 w-4" />
        მთავარზე დაბრუნება
      </Link>
    </div>
  );
}
