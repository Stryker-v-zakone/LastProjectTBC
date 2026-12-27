import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { CategoryIcon } from './CategoryIcon';
import {
  CATEGORY_LIST,
  INTENSITY_LABELS,
  MOOD_LABELS,
  toDateInputValue,
} from '../../utils/constants';

const INITIAL_FORM = {
  title: '',
  category: 'meal',
  date: toDateInputValue(),
  calories: '',
  waterMl: '',
  durationMinutes: '',
  sleepHours: '',
  intensity: 'medium',
  mood: 'good',
  completed: true,
  notes: '',
};

export function EntryFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialEntry = null,
  defaultCategory = 'meal',
  submitting = false,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialEntry) {
      setForm({
        title: initialEntry.title || '',
        category: initialEntry.category || 'meal',
        date: toDateInputValue(initialEntry.date),
        calories: initialEntry.calories || '',
        waterMl: initialEntry.waterMl || '',
        durationMinutes: initialEntry.durationMinutes || '',
        sleepHours: initialEntry.sleepHours || '',
        intensity: initialEntry.intensity || 'medium',
        mood: initialEntry.mood || 'good',
        completed: initialEntry.completed ?? true,
        notes: initialEntry.notes || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        category: defaultCategory,
        date: toDateInputValue(),
      });
    }
    setErrors({});
  }, [isOpen, initialEntry, defaultCategory]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim() || form.title.trim().length < 2) {
      next.title = 'სათაური უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს';
    }
    if (!form.date) {
      next.date = 'აირჩიეთ თარიღი';
    }
    if (form.category === 'meal' && form.calories !== '' && Number(form.calories) < 0) {
      next.calories = 'კალორიები არ შეიძლება იყოს უარყოფითი';
    }
    if (form.category === 'water' && (form.waterMl === '' || Number(form.waterMl) <= 0)) {
      next.waterMl = 'მიუთითეთ წყლის რაოდენობა (მლ)';
    }
    if (
      (form.category === 'workout' || form.category === 'mindfulness') &&
      (form.durationMinutes === '' || Number(form.durationMinutes) <= 0)
    ) {
      next.durationMinutes = 'მიუთითეთ ხანგრძლივობა (წუთები)';
    }
    if (
      form.category === 'sleep' &&
      (form.sleepHours === '' || Number(form.sleepHours) <= 0 || Number(form.sleepHours) > 24)
    ) {
      next.sleepHours = 'მიუთითეთ ძილის საათები (0.5 - 24)';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      category: form.category,
      date: new Date(`${form.date}T12:00:00`).toISOString(),
      calories:
        form.category === 'meal' || form.category === 'workout'
          ? Number(form.calories) || 0
          : 0,
      waterMl: form.category === 'water' ? Number(form.waterMl) || 0 : 0,
      durationMinutes:
        form.category === 'workout' || form.category === 'mindfulness'
          ? Number(form.durationMinutes) || 0
          : 0,
      sleepHours: form.category === 'sleep' ? Number(form.sleepHours) || 0 : 0,
      intensity: form.category === 'workout' ? form.intensity : null,
      mood: form.mood,
      completed: form.completed,
      notes: form.notes.trim(),
    };

    onSubmit(payload);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialEntry ? 'ჩანაწერის რედაქტირება' : 'ახალი ჯანსაღი ჩანაწერი'}
      subtitle="შეავსეთ დეტალები და დააკვირდით თქვენს ყოველდღიურ პროგრესს"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Category Selector */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            კატეგორია
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CATEGORY_LIST.map((cat) => {
              const active = form.category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setField('category', cat.key)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'border-teal-600 bg-teal-50 text-teal-800 shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CategoryIcon category={cat.key} className="h-4 w-4" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title & Date */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="entry-title" className="mb-1.5 block text-sm font-semibold text-slate-700">
              სათაური *
            </label>
            <input
              id="entry-title"
              type="text"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder={
                form.category === 'meal'
                  ? 'მაგ: შვრიის ფაფა კენკრით'
                  : form.category === 'workout'
                    ? 'მაგ: დილის სირბილი პარკში'
                    : form.category === 'water'
                      ? 'მაგ: დილის წყალი'
                      : form.category === 'sleep'
                        ? 'მაგ: ღამის ძილი'
                        : 'მაგ: სუნთქვითი მედიტაცია'
              }
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-teal-500/20 ${
                errors.title
                  ? 'border-rose-400 focus:border-rose-500'
                  : 'border-slate-200 focus:border-teal-600'
              }`}
            />
            {errors.title && <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="entry-date" className="mb-1.5 block text-sm font-semibold text-slate-700">
              თარიღი *
            </label>
            <input
              id="entry-date"
              type="date"
              value={form.date}
              onChange={(e) => setField('date', e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
        </div>

        {/* Category-specific Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {form.category === 'meal' && (
            <div>
              <label htmlFor="entry-calories" className="mb-1.5 block text-sm font-semibold text-slate-700">
                კალორიები (კკალ)
              </label>
              <input
                id="entry-calories"
                type="number"
                min="0"
                step="10"
                value={form.calories}
                onChange={(e) => setField('calories', e.target.value)}
                placeholder="მაგ: 420"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
              {errors.calories && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.calories}</p>
              )}
            </div>
          )}

          {form.category === 'water' && (
            <div>
              <label htmlFor="entry-water" className="mb-1.5 block text-sm font-semibold text-slate-700">
                წყლის რაოდენობა (მლ) *
              </label>
              <input
                id="entry-water"
                type="number"
                min="50"
                step="50"
                value={form.waterMl}
                onChange={(e) => setField('waterMl', e.target.value)}
                placeholder="მაგ: 500"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
              {errors.waterMl && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.waterMl}</p>
              )}
            </div>
          )}

          {(form.category === 'workout' || form.category === 'mindfulness') && (
            <div>
              <label htmlFor="entry-duration" className="mb-1.5 block text-sm font-semibold text-slate-700">
                ხანგრძლივობა (წუთი) *
              </label>
              <input
                id="entry-duration"
                type="number"
                min="1"
                value={form.durationMinutes}
                onChange={(e) => setField('durationMinutes', e.target.value)}
                placeholder="მაგ: 35"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
              {errors.durationMinutes && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.durationMinutes}</p>
              )}
            </div>
          )}

          {form.category === 'workout' && (
            <>
              <div>
                <label htmlFor="entry-intensity" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  ინტენსივობა
                </label>
                <select
                  id="entry-intensity"
                  value={form.intensity}
                  onChange={(e) => setField('intensity', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
                >
                  {Object.entries(INTENSITY_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="entry-burned" className="mb-1.5 block text-sm font-semibold text-slate-700">
                  დამწვარი კალორიები (არასავალდებულო)
                </label>
                <input
                  id="entry-burned"
                  type="number"
                  min="0"
                  value={form.calories}
                  onChange={(e) => setField('calories', e.target.value)}
                  placeholder="მაგ: 280"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
                />
              </div>
            </>
          )}

          {form.category === 'sleep' && (
            <div>
              <label htmlFor="entry-sleep" className="mb-1.5 block text-sm font-semibold text-slate-700">
                ძილის ხანგრძლივობა (საათი) *
              </label>
              <input
                id="entry-sleep"
                type="number"
                min="0.5"
                max="24"
                step="0.5"
                value={form.sleepHours}
                onChange={(e) => setField('sleepHours', e.target.value)}
                placeholder="მაგ: 7.5"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
              {errors.sleepHours && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.sleepHours}</p>
              )}
            </div>
          )}

          {/* Mood */}
          <div>
            <label htmlFor="entry-mood" className="mb-1.5 block text-sm font-semibold text-slate-700">
              განწყობა
            </label>
            <select
              id="entry-mood"
              value={form.mood}
              onChange={(e) => setField('mood', e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            >
              {Object.entries(MOOD_LABELS).map(([k, info]) => (
                <option key={k} value={k}>
                  {info.emoji} {info.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="entry-notes" className="mb-1.5 block text-sm font-semibold text-slate-700">
            შენიშვნა (არასავალდებულო)
          </label>
          <textarea
            id="entry-notes"
            rows={3}
            maxLength={1000}
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
            placeholder="დამატებითი დეტალები, ინგრედიენტები ან შეგრძნებები..."
            className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        {/* Completed toggle */}
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={form.completed}
            onChange={(e) => setField('completed', e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          შესრულებულია
        </label>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            გაუქმება
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting
              ? 'ინახება...'
              : initialEntry
                ? 'ცვლილებების შენახვა'
                : 'ჩანაწერის დამატება'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
