import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Utensils,
  Dumbbell,
  Droplets,
  Moon,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TbcBadge } from '../components/ui/TbcBadge';

const FEATURES = [
  {
    icon: Utensils,
    title: 'კვებისა და კალორიების აღრიცხვა',
    desc: 'დააფიქსირეთ საუზმე, ლანჩი და ვახშამი, შეადარეთ დღიურ მიზნებს და შეინარჩუნეთ ბალანსი.',
    iconClass: 'bg-amber-50 text-amber-700',
  },
  {
    icon: Dumbbell,
    title: 'ვარჯიშები და აქტივობა',
    desc: 'აკონტროლეთ ვარჯიშის ხანგრძლივობა, ინტენსივობა და დამწვარი კალორიები ერთ სივრცეში.',
    iconClass: 'bg-emerald-50 text-emerald-700',
  },
  {
    icon: Droplets,
    title: 'წყლის ბალანსი',
    desc: 'ერთი დაჭერით ჩაიწერეთ მიღებული წყალი და დარჩით ჰიდრატირებული მთელი დღის განმავლობაში.',
    iconClass: 'bg-sky-50 text-sky-700',
  },
  {
    icon: Moon,
    title: 'ძილისა და განტვირთვის რიტმი',
    desc: 'შეაფასეთ ძილის ხანგრძლივობა, მედიტაცია და განწყობა უკეთესი ენერგიისთვის.',
    iconClass: 'bg-indigo-50 text-indigo-700',
  },
];

export function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-teal-50/80 via-[#F6F9F8] to-[#F6F9F8] pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-bold text-teal-800 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              <span>Google Gemini AI-ით გაძლიერებული ჯანსაღი პლატფორმა</span>
            </div>

            <h1 className="text-3xl leading-[1.18] font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              აქციე ჯანსაღი ჩვევები
              <span className="mt-1 block text-teal-700">მარტივ ყოველდღიურობად</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              VitaFlow აერთიანებს კვების, ვარჯიშის, წყლისა და ძილის მონიტორინგს პერსონალურ
              AI მწვრთნელთან ერთად — შექმნილია იმისთვის, რომ რეალურად მიაღწიო შენს მიზნებს.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
              >
                <span>{isAuthenticated ? 'დაშბორდზე გადასვლა' : 'დაიწყე უფასოდ'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  უკვე მაქვს ანგარიში
                </Link>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-600" />
                უსაფრთხო JWT ავტორიზაცია
              </span>
              <span className="inline-flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-teal-600" />
                7-დღიანი პროგრესის ანალიტიკა
              </span>
            </div>
          </div>

          {/* Interactive-looking Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-teal-950/5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-teal-700">დღევანდელი ბალანსი</p>
                  <h2 className="text-lg font-extrabold text-slate-900">შენი ყოველდღიური მიმოხილვა</h2>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  🔥 7 დღე
                </span>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'კვება', value: '1,640 / 2,000 კკალ', pct: 82, color: 'bg-amber-500' },
                  { label: 'წყალი', value: '2,000 / 2,500 მლ', pct: 80, color: 'bg-sky-500' },
                  { label: 'ვარჯიში', value: '45 / 45 წთ', pct: 100, color: 'bg-emerald-500' },
                  { label: 'ძილი', value: '7.5 / 8 სთ', pct: 94, color: 'bg-indigo-500' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700">{item.label}</span>
                      <span className="text-slate-500">{item.value}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-teal-900">VitaFlow AI რჩევა</p>
                    <p className="mt-1 text-xs leading-relaxed text-teal-800/90">
                      შესანიშნავი რიტმი გაქვს! დაამატე 500 მლ წყალი და 10-წუთიანი გაწელვა
                      დღევანდელი გეგმის 100%-ით შესასრულებლად.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-wider text-teal-700 uppercase">
            ყველაფერი ერთ პლატფორმაში
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            ჯანსაღი ცხოვრების 4 მთავარი საყრდენი
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            დაამატე, შეცვალე, გაფილტრე და გააანალიზე შენი ჩვევები სრული CRUD სისტემით.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <article
                key={f.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${f.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* AI Section */}
      <section id="ai-section" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-white sm:px-12 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Google Gemini AI ინტეგრაცია</span>
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                პერსონალური AI მწვრთნელი, რომელიც შენს მონაცემებს იცნობს
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                ყველა AI მოთხოვნა დაცულად სრულდება Back-End სერვერის გავლით. მიიღე
                პერსონალიზებული კვების გეგმა, ვარჯიშის რუტინა და ბოლო 7 დღის პროგრესის ანალიზი.
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
                {[
                  '1 დღის დაბალანსებული კვების გეგმა კალორიების მიხედვით',
                  'ინდივიდუალური ვარჯიშის პროგრამა შენი დონის შესაბამისად',
                  'ინტერაქტიული დიალოგი ქართულ ენაზე, ისტორიის შენახვით',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col items-start gap-5 rounded-2xl border border-white/10 bg-white/5 p-6 lg:col-span-5">
              <h3 className="text-lg font-bold">მზად ხარ ცვლილებისთვის?</h3>
              <p className="text-sm text-slate-300">
                შექმენი ანგარიში წამებში, დააყენე შენი მიზნები და დაიწყე ჯანსაღი მოგზაურობა დღესვე.
              </p>
              <Link
                to={isAuthenticated ? '/ai-coach' : '/register'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-teal-400"
              >
                <span>{isAuthenticated ? 'AI მწვრთნელის გახსნა' : 'უფასო რეგისტრაცია'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="flex w-full items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs text-slate-400">პარტნიორი:</span>
                <TbcBadge compact className="bg-white/95" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
