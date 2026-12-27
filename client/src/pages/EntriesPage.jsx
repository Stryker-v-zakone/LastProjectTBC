import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Filter,
} from 'lucide-react';
import { entriesApi } from '../api/services';
import { getApiErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { SkeletonList } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmModal } from '../components/ui/Modal';
import { CategoryIcon } from '../components/entries/CategoryIcon';
import { EntryFormModal } from '../components/entries/EntryFormModal';
import {
  CATEGORY_LIST,
  CATEGORY_META,
  INTENSITY_LABELS,
  MOOD_LABELS,
  formatDateKa,
  formatEntryMetric,
} from '../utils/constants';

export function EntriesPage() {
  const toast = useToast();

  const [entries, setEntries] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('-date');

  // Create / Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await entriesApi.list({
        category,
        search: debouncedSearch || undefined,
        sort,
        limit: 50,
      });
      setEntries(res.data.entries);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'ჩანაწერების ჩატვირთვა ვერ მოხერხდა'));
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch, sort]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const openCreate = () => {
    setEditingEntry(null);
    setFormOpen(true);
  };

  const openEdit = (entry) => {
    setEditingEntry(entry);
    setFormOpen(true);
  };

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (editingEntry) {
        const res = await entriesApi.update(editingEntry._id, payload);
        setEntries((prev) =>
          prev.map((item) => (item._id === editingEntry._id ? res.data.entry : item))
        );
        toast.success('ჩანაწერი წარმატებით განახლდა');
      } else {
        await entriesApi.create(payload);
        toast.success('ჩანაწერი წარმატებით დაემატა');
        await fetchEntries();
      }
      setFormOpen(false);
      setEditingEntry(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'შენახვა ვერ მოხერხდა'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleCompleted = async (entry) => {
    const nextVal = !entry.completed;
    try {
      const res = await entriesApi.update(entry._id, { completed: nextVal });
      setEntries((prev) =>
        prev.map((item) => (item._id === entry._id ? res.data.entry : item))
      );
      toast.success(nextVal ? 'მონიშნულია შესრულებულად' : 'სტატუსი განახლდა');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'სტატუსის შეცვლა ვერ მოხერხდა'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await entriesApi.remove(deleteTarget._id);
      setEntries((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      toast.success('ჩანაწერი წაიშალა');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'წაშლა ვერ მოხერხდა'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-wider text-teal-700 uppercase">
            სრული CRUD მართვა
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            ჩემი ჯანსაღი ჩანაწერები
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            სულ ნაპოვნია: <span className="font-bold text-slate-800">{pagination.total}</span> ჩანაწერი
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          <span>ახალი ჩანაწერი</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-6 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="მოძებნე სათაურით ან შენიშვნით..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="დახარისხება"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-teal-600 md:w-auto"
            >
              <option value="-date">უახლესი პირველი</option>
              <option value="date">უძველესი პირველი</option>
              <option value="-calories">მაღალი კალორიები</option>
              <option value="-durationMinutes">ხანგრძლივობით</option>
              <option value="title">ანბანის მიხედვით</option>
            </select>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              category === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            ყველა
          </button>
          {CATEGORY_LIST.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategory(cat.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat.key
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <CategoryIcon category={cat.key} className="h-3.5 w-3.5" />
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content States */}
      {loading ? (
        <SkeletonList rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchEntries} />
      ) : entries.length === 0 ? (
        <EmptyState
          title={
            debouncedSearch || category !== 'all'
              ? 'ფილტრით ჩანაწერი ვერ მოიძებნა'
              : 'ჯერ არცერთი ჩანაწერი არ გაქვს'
          }
          description={
            debouncedSearch || category !== 'all'
              ? 'სცადე სხვა საძიებო სიტყვა ან გაასუფთავე კატეგორიის ფილტრი.'
              : 'დააჭირე „ახალი ჩანაწერი“ და შეინახე კვება, ვარჯიში, წყალი ან ძილი.'
          }
          actionLabel={
            debouncedSearch || category !== 'all'
              ? 'ფილტრების გასუფთავება'
              : 'პირველი ჩანაწერის დამატება'
          }
          onAction={() => {
            if (debouncedSearch || category !== 'all') {
              setSearch('');
              setCategory('all');
            } else {
              openCreate();
            }
          }}
        />
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const meta = CATEGORY_META[entry.category] || CATEGORY_META.meal;
            const moodInfo = MOOD_LABELS[entry.mood];
            return (
              <article
                key={entry._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-teal-200 hover:shadow-sm sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggleCompleted(entry)}
                    className="mt-1 shrink-0 text-teal-700 transition hover:scale-105"
                    title={entry.completed ? 'შესრულებულია' : 'არ არის შესრულებული'}
                    aria-label="სტატუსის შეცვლა"
                  >
                    {entry.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-300" />
                    )}
                  </button>

                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${meta.iconBg}`}>
                    <CategoryIcon category={entry.category} className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <h3
                      className={`text-sm font-bold sm:text-base ${
                        entry.completed ? 'text-slate-900' : 'text-slate-500 line-through'
                      }`}
                    >
                      {entry.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <span>{formatDateKa(entry.date)}</span>
                      {entry.intensity && (
                        <span>· ინტენსივობა: {INTENSITY_LABELS[entry.intensity]}</span>
                      )}
                      {moodInfo && (
                        <span>
                          · {moodInfo.emoji} {moodInfo.label}
                        </span>
                      )}
                    </div>
                    {entry.notes && (
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                  <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-800">
                    {formatEntryMetric(entry)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                      title="რედაქტირება"
                      aria-label="ჩანაწერის რედაქტირება"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(entry)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                      title="წაშლა"
                      aria-label="ჩანაწერის წაშლა"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      <EntryFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEntry(null);
        }}
        onSubmit={handleSave}
        initialEntry={editingEntry}
        submitting={submitting}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="ჩანაწერის წაშლა"
        message={`დარწმუნებული ხართ, რომ გსურთ „${deleteTarget?.title || ''}“ ჩანაწერის წაშლა?`}
        loading={deleting}
      />
    </div>
  );
}
