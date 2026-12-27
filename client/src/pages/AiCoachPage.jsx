import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  Utensils,
  Dumbbell,
  BarChart3,
  Trash2,
  Bot,
  User as UserIcon,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { aiApi } from '../api/services';
import { getApiErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { ConfirmModal } from '../components/ui/Modal';
import { MarkdownLite } from '../components/ui/MarkdownLite';

const GENERATORS = [
  {
    type: 'meal-plan',
    title: 'დღის კვების გეგმა',
    desc: 'დაბალანსებული მენიუ შენი კალორიების მიხედვით',
    icon: Utensils,
    iconClass: 'bg-amber-50 text-amber-700',
  },
  {
    type: 'workout-plan',
    title: 'ვარჯიშის რუტინა',
    desc: 'ეფექტური ვარჯიში შენი დონისა და მიზნისთვის',
    icon: Dumbbell,
    iconClass: 'bg-emerald-50 text-emerald-700',
  },
  {
    type: 'weekly-analysis',
    title: 'კვირის პროგრესის ანალიზი',
    desc: 'ბოლო 7 დღის ჩანაწერების შეფასება და რჩევები',
    icon: BarChart3,
    iconClass: 'bg-sky-50 text-sky-700',
  },
];

const QUICK_PROMPTS = [
  'რა ვჭამო ვარჯიშის შემდეგ ენერგიის აღსადგენად?',
  'როგორ გავიუმჯობესო ძილის ხარისხი ბუნებრივად?',
  'მირჩიე 15-წუთიანი დილის გახურების ვარჯიში',
];

export function AiCoachPage() {
  const toast = useToast();
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState('');

  const [input, setInput] = useState('');
  const [preferences, setPreferences] = useState('');
  const [sending, setSending] = useState(false);
  const [aiError, setAiError] = useState('');
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    setHistoryError('');
    try {
      const res = await aiApi.history();
      setMessages(res.data.messages || []);
    } catch (err) {
      setHistoryError(getApiErrorMessage(err, 'ისტორიის ჩატვირთვა ვერ მოხერხდა'));
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSendChat = async (e) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    if (trimmed.length < 2) {
      setAiError('შეიყვანეთ მინიმუმ 2 სიმბოლო');
      return;
    }

    setAiError('');
    setSending(true);
    try {
      const res = await aiApi.chat(trimmed);
      setMessages((prev) => [
        ...prev,
        res.data.userMessage,
        res.data.assistantMessage,
      ]);
      setInput('');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'AI ასისტენტთან კავშირი ვერ მოხერხდა');
      setAiError(msg);
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  const handleGenerate = async (type) => {
    if (sending) return;
    setAiError('');
    setSending(true);
    try {
      const res = await aiApi.generate(type, preferences.trim());
      setMessages((prev) => [
        ...prev,
        res.data.userMessage,
        res.data.assistantMessage,
      ]);
      setPreferences('');
      toast.success('პერსონალური AI გეგმა მზადაა!');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'გეგმის გენერირება ვერ მოხერხდა');
      setAiError(msg);
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  const handleClearHistory = async () => {
    setClearing(true);
    try {
      await aiApi.clearHistory();
      setMessages([]);
      setClearModalOpen(false);
      toast.success('საუბრის ისტორია გასუფთავდა');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'ისტორიის წაშლა ვერ მოხერხდა'));
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Google Gemini AI (დაცული Back-End)</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            VitaFlow AI მწვრთნელი
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            პერსონალიზებული რჩევები, კვებისა და ვარჯიშის გეგმები შენი რეალური ჩანაწერების საფუძველზე.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setClearModalOpen(true)}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 sm:self-auto"
          >
            <Trash2 className="h-4 w-4" />
            <span>ისტორიის გასუფთავება</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Smart Generators Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900">ჭკვიანი გენერატორები</h2>
            <p className="mt-1 text-xs text-slate-500">
              ერთი დაჭერით მიიღე შენს მიზნებზე მორგებული გეგმა
            </p>

            <div className="mt-4">
              <label htmlFor="ai-prefs" className="mb-1.5 block text-xs font-semibold text-slate-600">
                დამატებითი სურვილი (არასავალდებულო)
              </label>
              <input
                id="ai-prefs"
                type="text"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                placeholder="მაგ: ვეგეტარიანული, სახლის პირობებში..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="mt-4 space-y-2.5">
              {GENERATORS.map((gen) => {
                const Icon = gen.icon;
                return (
                  <button
                    key={gen.type}
                    type="button"
                    disabled={sending}
                    onClick={() => handleGenerate(gen.type)}
                    className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-teal-300 hover:bg-teal-50/60 disabled:opacity-50"
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${gen.iconClass}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{gen.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{gen.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              სწრაფი შეკითხვები
            </h3>
            <div className="mt-3 flex flex-col gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => setInput(q)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:border-teal-300 hover:text-teal-800 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Chat Area */}
        <section className="flex h-[620px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-8">
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {loadingHistory ? (
              <LoadingSpinner label="საუბრის ისტორია იტვირთება..." />
            ) : historyError ? (
              <ErrorState message={historyError} onRetry={loadHistory} />
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  რით შემიძლია დაგეხმარო დღეს?
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-500">
                  მკითხე კვების, ვარჯიშის, ძილის ან მოტივაციის შესახებ — ან აირჩიე მარცხნივ
                  მდებარე ჭკვიანი გენერატორი.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg._id}
                    className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        isUser
                          ? 'bg-slate-900 text-white'
                          : 'bg-teal-700 text-white'
                      }`}
                    >
                      {isUser ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        isUser
                          ? 'bg-teal-700 text-sm text-white'
                          : 'border border-slate-200/80 bg-slate-50 text-slate-800'
                      }`}
                    >
                      {isUser ? (
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <MarkdownLite content={msg.content} />
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
                  <span>VitaFlow AI ფიქრობს...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {aiError && (
            <div className="mx-4 mb-2 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{aiError}</span>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSendChat}
            className="flex items-center gap-2.5 border-t border-slate-100 bg-white p-3 sm:p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (aiError) setAiError('');
              }}
              placeholder="დაუსვი შეკითხვა AI მწვრთნელს..."
              disabled={sending}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 disabled:bg-slate-50"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs transition hover:bg-teal-800 disabled:opacity-50"
              aria-label="გაგზავნა"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>

      <ConfirmModal
        isOpen={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        onConfirm={handleClearHistory}
        title="ისტორიის გასუფთავება"
        message="დარწმუნებული ხართ, რომ გსურთ AI მწვრთნელთან მიმოწერის სრული ისტორიის წაშლა?"
        confirmLabel="დიახ, გასუფთავება"
        loading={clearing}
      />
    </div>
  );
}
