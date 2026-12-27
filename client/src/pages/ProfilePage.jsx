import { useEffect, useState } from 'react';
import { Save, Target, User, Activity, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authApi } from '../api/services';
import { getApiErrorMessage } from '../api/client';
import {
  ACTIVITY_LEVEL_OPTIONS,
  PRIMARY_GOAL_OPTIONS,
  computeBmi,
} from '../utils/constants';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    age: '',
    heightCm: '',
    weightKg: '',
    activityLevel: 'moderate',
    primaryGoal: 'improve_energy',
    calories: 2000,
    waterMl: 2500,
    workoutMinutes: 45,
    sleepHours: 8,
  });
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      age: user.profile?.age ?? '',
      heightCm: user.profile?.heightCm ?? '',
      weightKg: user.profile?.weightKg ?? '',
      activityLevel: user.profile?.activityLevel || 'moderate',
      primaryGoal: user.profile?.primaryGoal || 'improve_energy',
      calories: user.goals?.calories ?? 2000,
      waterMl: user.goals?.waterMl ?? 2500,
      workoutMinutes: user.goals?.workoutMinutes ?? 45,
      sleepHours: user.goals?.sleepHours ?? 8,
    });
  }, [user]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedBanner(false);
    setError('');
  };

  const bmi = computeBmi(form.heightCm, form.weightKg);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSavedBanner(false);

    if (form.name.trim().length < 2) {
      setError('სახელი უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        profile: {
          age: form.age === '' ? null : Number(form.age),
          heightCm: form.heightCm === '' ? null : Number(form.heightCm),
          weightKg: form.weightKg === '' ? null : Number(form.weightKg),
          activityLevel: form.activityLevel,
          primaryGoal: form.primaryGoal,
        },
        goals: {
          calories: Number(form.calories) || 2000,
          waterMl: Number(form.waterMl) || 2500,
          workoutMinutes: Number(form.workoutMinutes) || 45,
          sleepHours: Number(form.sleepHours) || 8,
        },
      };

      const res = await authApi.updateProfile(payload);
      updateUser(res.data.user);
      setSavedBanner(true);
      toast.success('პროფილი და დღიური მიზნები განახლდა!');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'შენახვა ვერ მოხერხდა');
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold text-white shadow-sm"
            style={{ backgroundColor: user?.avatarColor || '#0F766E' }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{user?.name}</h1>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        {bmi && (
          <div className={`rounded-2xl border px-4 py-2.5 text-center ${bmi.colorClass}`}>
            <p className="text-[11px] font-bold uppercase opacity-80">BMI ინდექსი</p>
            <p className="text-xl font-extrabold leading-tight">{bmi.value}</p>
            <p className="text-xs font-semibold">{bmi.label}</p>
          </div>
        )}
      </div>

      {savedBanner && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>ცვლილებები წარმატებით შეინახა! AI მწვრთნელი ახალ მიზნებს გამოიყენებს.</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-2.5">
            <User className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">პირადი მონაცემები</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="prof-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
                სახელი
              </label>
              <input
                id="prof-name"
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="prof-age" className="mb-1.5 block text-sm font-semibold text-slate-700">
                ასაკი
              </label>
              <input
                id="prof-age"
                type="number"
                min="12"
                max="120"
                value={form.age}
                onChange={(e) => setField('age', e.target.value)}
                placeholder="მაგ: 24"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="prof-height" className="mb-1.5 block text-sm font-semibold text-slate-700">
                სიმაღლე (სმ)
              </label>
              <input
                id="prof-height"
                type="number"
                min="100"
                max="250"
                value={form.heightCm}
                onChange={(e) => setField('heightCm', e.target.value)}
                placeholder="მაგ: 175"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="prof-weight" className="mb-1.5 block text-sm font-semibold text-slate-700">
                წონა (კგ)
              </label>
              <input
                id="prof-weight"
                type="number"
                min="30"
                max="300"
                step="0.5"
                value={form.weightKg}
                onChange={(e) => setField('weightKg', e.target.value)}
                placeholder="მაგ: 70"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="prof-activity" className="mb-1.5 block text-sm font-semibold text-slate-700">
                აქტივობის დონე
              </label>
              <select
                id="prof-activity"
                value={form.activityLevel}
                onChange={(e) => setField('activityLevel', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              >
                {ACTIVITY_LEVEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-goal" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Activity className="h-4 w-4 text-teal-600" />
                მთავარი მიზანი
              </label>
              <select
                id="prof-goal"
                value={form.primaryGoal}
                onChange={(e) => setField('primaryGoal', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              >
                {PRIMARY_GOAL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Daily Targets */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-2.5">
            <Target className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">დღიური მიზნები</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="goal-cal" className="mb-1.5 block text-sm font-semibold text-slate-700">
                კალორიები (კკალ)
              </label>
              <input
                id="goal-cal"
                type="number"
                min="800"
                max="8000"
                step="50"
                value={form.calories}
                onChange={(e) => setField('calories', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="goal-water" className="mb-1.5 block text-sm font-semibold text-slate-700">
                წყალი (მლ)
              </label>
              <input
                id="goal-water"
                type="number"
                min="500"
                max="10000"
                step="100"
                value={form.waterMl}
                onChange={(e) => setField('waterMl', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="goal-workout" className="mb-1.5 block text-sm font-semibold text-slate-700">
                ვარჯიში (წთ)
              </label>
              <input
                id="goal-workout"
                type="number"
                min="5"
                max="480"
                step="5"
                value={form.workoutMinutes}
                onChange={(e) => setField('workoutMinutes', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="goal-sleep" className="mb-1.5 block text-sm font-semibold text-slate-700">
                ძილი (სთ)
              </label>
              <input
                id="goal-sleep"
                type="number"
                min="4"
                max="14"
                step="0.5"
                value={form.sleepHours}
                onChange={(e) => setField('sleepHours', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'ინახება...' : 'ცვლილებების შენახვა'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
