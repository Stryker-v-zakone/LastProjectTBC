import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Droplets,
  Dumbbell,
  Moon,
  Plus,
  Sparkles,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { entriesApi } from '../api/services';
import { getApiErrorMessage } from '../api/client';
import { SkeletonCards, SkeletonList } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';
import { CategoryIcon } from '../components/entries/CategoryIcon';
import { EntryFormModal } from '../components/entries/EntryFormModal';
import {
  CATEGORY_META,
  formatDateKa,
  formatEntryMetric,
  formatShortDayKa,
} from '../utils/constants';

const CHART_METRICS = [
  { key: 'waterMl', label: 'წყალი (მლ)', barClass: 'bg-sky-500' },
  { key: 'calories', label: 'კალორიები', barClass: 'bg-amber-500' },
  { key: 'workoutMinutes', label: 'ვარჯიში (წთ)', barClass: 'bg-emerald-500' },
];

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartMetric, setChartMetric] = useState('waterMl');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState('meal');
  const [submitting, setSubmitting] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await entriesApi.stats();
      setStats(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'სტატისტიკის ჩატვირთვა ვერ მოხერხდა'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleQuickCreate = async (payload) => {
    setSubmitting(true);
    try {
      await entriesApi.create(payload);
      toast.success('ჩანაწერი წარმატებით დაემატა!');
      setModalOpen(false);
      await loadStats();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'ჩანაწერის დამატება ვერ მოხერხდა'));
    } finally {
      setSubmitting(false);
    }
  };

  const openQuickModal = (category) => {
    setModalCategory(category);
    setModalOpen(true);
  };

  const kpis = stats
    ? [
        {
          label: 'კალორიები',
          value: stats.today.calories,
          goal: stats.goals.calories,
          unit: 'კკალ',
          icon: Flame,
          iconClass: 'bg-amber-50 text-amber-600',
          barClass: 'bg-amber-500',
        },
        {
          label: 'წყალი',
          value: stats.today.waterMl,
          goal: stats.goals.waterMl,
          unit: 'მლ',
          icon: Droplets,
          iconClass: 'bg-sky-50 text-sky-600',
          barClass: 'bg-sky-500',
        },
        {
          label: 'ვარჯიში',
          value: stats.today.workoutMinutes,
          goal: stats.goals.workoutMinutes,
          unit: 'წთ',
          icon: Dumbbell,
          iconClass: 'bg-emerald-50 text-emerald-600',
          barClass: 'bg-emerald-500',
        },
        {
          label: 'ძილი',
          value: Number(stats.today.sleepHours.toFixed(1)),
          goal: stats.goals.sleepHours,
          unit: 'სთ',
          icon: Moon,
          iconClass: 'bg-indigo-50 text-indigo-600',
          barClass: 'bg-indigo-500',
        },
      ]
    : [];

  const activeMetricMeta =
    CHART_METRICS.find((m) => m.key === chartMetric) || CHART_METRICS[0];
  const dailySeries = stats?.dailySeries || [];
  const maxChartValue = Math.max(
    1,
    ...dailySeries.map((d) => Number(d[chartMetric]) || 0)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-wider text-teal-700 uppercase">
            ყოველდღიური მიმოხილვა
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            გამარჯობა, {user?.name || 'მომხმარებელო'} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            თვალი ადევნე დღევანდელ პროგრესს და შეინარჩუნე ჯანსაღი რიტმი.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {stats && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm font-bold text-amber-800">
              <Zap className="h-4 w-4 text-amber-600" />
              <span>სერია: {stats.streakDays} დღე</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => openQuickModal('meal')}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            <span>ახალი ჩანაწერი</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <SkeletonCards count={4} />
          <SkeletonList rows={3} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadStats} />
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((item) => {
              const Icon = item.icon;
              const pct = Math.min(
                100,
                Math.round(((item.value || 0) / Math.max(1, item.goal)) * 100)
              );
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-md"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-600">{item.label}</span>
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.iconClass}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mb-3 flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-slate-900">
                      {item.value}
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      / {item.goal} {item.unit}
                    </span>
                  </div>
                  <ProgressBar value={item.value} max={item.goal} colorClass={item.barClass} />
                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    მიზნის {pct}% შესრულებულია
                  </p>
                </div>
              );
            })}
          </div>

          {/* Middle Grid: 7-Day Chart + Quick Actions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 7-Day Bar Chart */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-8">
              <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-slate-900">ბოლო 7 დღის დინამიკა</h2>
                  <p className="text-xs text-slate-500">აირჩიე მაჩვენებელი გრაფიკის შესაცვლელად</p>
                </div>
                <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
                  {CHART_METRICS.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setChartMetric(m.key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        chartMetric === m.key
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex h-52 items-end justify-between gap-2 pt-4 sm:gap-4">
                {dailySeries.map((day) => {
                  const val = Number(day[chartMetric]) || 0;
                  const heightPct = val > 0 ? Math.max(8, Math.round((val / maxChartValue) * 100)) : 4;
                  return (
                    <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {val > 0 ? val : '—'}
                      </span>
                      <div className="flex h-36 w-full max-w-[44px] items-end rounded-xl bg-slate-100/80 p-1">
                        <div
                          className={`w-full rounded-lg transition-all duration-500 ${
                            val > 0 ? activeMetricMeta.barClass : 'bg-slate-200'
                          }`}
                          style={{ height: `${heightPct}%` }}
                          title={`${day.date}: ${val}`}
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-600">
                        {formatShortDayKa(day.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions + AI CTA */}
            <div className="flex flex-col gap-4 lg:col-span-4">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <h2 className="mb-3 text-base font-bold text-slate-900">სწრაფი დამატება</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { key: 'meal', label: 'კვება' },
                    { key: 'water', label: 'წყალი' },
                    { key: 'workout', label: 'ვარჯიში' },
                    { key: 'sleep', label: 'ძილი' },
                  ].map((q) => (
                    <button
                      key={q.key}
                      type="button"
                      onClick={() => openQuickModal(q.key)}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
                    >
                      <CategoryIcon category={q.key} className="h-4 w-4 text-teal-700" />
                      <span>{q.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-800 p-5 text-white shadow-sm">
                <div>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold">გჭირდება პერსონალური გეგმა?</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-teal-100">
                    VitaFlow AI გააანალიზებს შენს ბოლო 7 დღეს და მოგცემს კვების ან ვარჯიშის რჩევას.
                  </p>
                </div>
                <Link
                  to="/ai-coach"
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-900 transition hover:bg-teal-50"
                >
                  <span>AI მწვრთნელთან გადასვლა</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Entries */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">ბოლო ჩანაწერები</h2>
              <Link
                to="/entries"
                className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline"
              >
                <span>ყველას ნახვა</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {stats.recentEntries.length === 0 ? (
              <EmptyState
                title="ჩანაწერები ჯერ არ გაქვს"
                description="დაამატე პირველი კვება, წყალი ან ვარჯიში და დაიწყე სტატისტიკის შევსება."
                actionLabel="პირველი ჩანაწერის დამატება"
                onAction={() => openQuickModal('meal')}
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {stats.recentEntries.map((entry) => {
                  const meta = CATEGORY_META[entry.category] || CATEGORY_META.meal;
                  return (
                    <div
                      key={entry._id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${meta.iconBg}`}>
                          <CategoryIcon category={entry.category} className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{entry.title}</p>
                          <p className="text-xs text-slate-500">
                            {meta.label} · {formatDateKa(entry.date)}
                          </p>
                        </div>
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-xs font-bold ${meta.badgeClass}`}>
                        {formatEntryMetric(entry)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <EntryFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleQuickCreate}
        defaultCategory={modalCategory}
        submitting={submitting}
      />
    </div>
  );
}
