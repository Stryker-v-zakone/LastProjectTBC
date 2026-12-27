import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage } from '../api/client';

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (name.trim().length < 2) {
      next.name = 'სახელი უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს';
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      next.email = 'შეიყვანეთ სწორი ელ-ფოსტის მისამართი';
    }
    if (password.length < 8) {
      next.password = 'პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'პაროლები არ ემთხვევა';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      toast.success('ანგარიში წარმატებით შეიქმნა!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'რეგისტრაცია ვერ მოხერხდა'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-xs">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">ანგარიშის შექმნა</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            დაიწყე შენი ჯანსაღი ცხოვრების წესის მართვა დღესვე
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
              სახელი
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="მაგ: ნინო"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-teal-500/20 ${
                errors.name ? 'border-rose-400' : 'border-slate-200 focus:border-teal-600'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
              ელ-ფოსტა
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="you@example.com"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-teal-500/20 ${
                errors.email ? 'border-rose-400' : 'border-slate-200 focus:border-teal-600'
              }`}
            />
            {errors.email && <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1.5 block text-sm font-semibold text-slate-700">
              პაროლი
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((p) => ({ ...p, password: '' }));
                }}
                placeholder="მინიმუმ 8 სიმბოლო"
                className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm outline-none transition focus:ring-2 focus:ring-teal-500/20 ${
                  errors.password ? 'border-rose-400' : 'border-slate-200 focus:border-teal-600'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label="პაროლის ჩვენება"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="mb-1.5 block text-sm font-semibold text-slate-700">
              გაიმეორე პაროლი
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setErrors((p) => ({ ...p, confirmPassword: '' }));
              }}
              placeholder="გაიმეორე პაროლი"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-teal-500/20 ${
                errors.confirmPassword ? 'border-rose-400' : 'border-slate-200 focus:border-teal-600'
              }`}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting ? 'იქმნება...' : 'რეგისტრაცია'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          უკვე გაქვს ანგარიში?{' '}
          <Link to="/login" className="font-bold text-teal-700 hover:underline">
            შესვლა
          </Link>
        </p>
      </div>
    </div>
  );
}
