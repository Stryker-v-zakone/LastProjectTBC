import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Menu,
  X,
  LayoutDashboard,
  ClipboardList,
  Sparkles,
  User,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const AUTH_NAV = [
  { to: '/dashboard', label: 'მთავარი', icon: LayoutDashboard },
  { to: '/entries', label: 'ჩანაწერები', icon: ClipboardList },
  { to: '/ai-coach', label: 'AI მწვრთნელი', icon: Sparkles },
  { to: '/profile', label: 'პროფილი', icon: User },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    toast.info('სისტემიდან წარმატებით გამოხვედით');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-teal-50 text-teal-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-2.5 text-slate-900"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
            <Leaf className="h-5 w-5" />
          </div>
          <span className="text-lg font-extrabold tracking-tight">
            Vita<span className="text-teal-700">Flow</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="მთავარი ნავიგაცია">
          {isAuthenticated ? (
            <>
              {AUTH_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} className={navLinkClass}>
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </>
          ) : (
            <>
              <NavLink to="/" className={navLinkClass} end>
                მთავარი
              </NavLink>
              <a
                href="#features"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                შესაძლებლობები
              </a>
              <a
                href="#ai-section"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                AI ასისტენტი
              </a>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-teal-300"
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: user?.avatarColor || '#0F766E' }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className="max-w-[120px] truncate">{user?.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                title="გასვლა"
              >
                <LogOut className="h-4 w-4" />
                <span>გასვლა</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                შესვლა
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
              >
                რეგისტრაცია
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
          aria-label="მენიუ"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {isAuthenticated ? (
              <>
                {AUTH_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className={navLinkClass}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>სისტემიდან გასვლა</span>
                </button>
              </>
            ) : (
              <>
                <NavLink to="/" end onClick={() => setOpen(false)} className={navLinkClass}>
                  მთავარი
                </NavLink>
                <a
                  href="#features"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600"
                >
                  შესაძლებლობები
                </a>
                <a
                  href="#ai-section"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600"
                >
                  AI ასისტენტი
                </a>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700"
                  >
                    შესვლა
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="rounded-xl bg-teal-700 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    რეგისტრაცია
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
