export const CATEGORY_META = {
  meal: {
    key: 'meal',
    label: 'კვება',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-700',
    barColor: 'bg-amber-500',
    accentHex: '#F59E0B',
    unit: 'კკალ',
  },
  workout: {
    key: 'workout',
    label: 'ვარჯიში',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    barColor: 'bg-emerald-500',
    accentHex: '#10B981',
    unit: 'წთ',
  },
  water: {
    key: 'water',
    label: 'წყალი',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    iconBg: 'bg-sky-100 text-sky-700',
    barColor: 'bg-sky-500',
    accentHex: '#0EA5E9',
    unit: 'მლ',
  },
  sleep: {
    key: 'sleep',
    label: 'ძილი',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBg: 'bg-indigo-100 text-indigo-700',
    barColor: 'bg-indigo-500',
    accentHex: '#6366F1',
    unit: 'სთ',
  },
  mindfulness: {
    key: 'mindfulness',
    label: 'განტვირთვა',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    iconBg: 'bg-teal-100 text-teal-700',
    barColor: 'bg-teal-500',
    accentHex: '#14B8A6',
    unit: 'წთ',
  },
};

export const CATEGORY_LIST = Object.values(CATEGORY_META);

export const MOOD_LABELS = {
  energized: { label: 'ენერგიული', emoji: '⚡' },
  good: { label: 'კარგად', emoji: '😊' },
  neutral: { label: 'ნეიტრალური', emoji: '😐' },
  tired: { label: 'დაღლილი', emoji: '😴' },
  stressed: { label: 'სტრესში', emoji: '😣' },
};

export const INTENSITY_LABELS = {
  low: 'დაბალი',
  medium: 'საშუალო',
  high: 'მაღალი',
};

export const ACTIVITY_LEVEL_OPTIONS = [
  { value: 'sedentary', label: 'მჯდომარე ცხოვრების წესი' },
  { value: 'light', label: 'მსუბუქი აქტივობა (1-2 დღე/კვირა)' },
  { value: 'moderate', label: 'ზომიერი აქტივობა (3-4 დღე/კვირა)' },
  { value: 'active', label: 'აქტიური (5+ დღე/კვირა)' },
  { value: 'athlete', label: 'მაღალი ინტენსივობა / სპორტი' },
];

export const PRIMARY_GOAL_OPTIONS = [
  { value: 'lose_weight', label: 'წონის ჯანსაღი კლება' },
  { value: 'maintain', label: 'ბალანსისა და წონის შენარჩუნება' },
  { value: 'build_muscle', label: 'კუნთოვანი მასის ზრდა' },
  { value: 'improve_energy', label: 'ენერგიისა და გამძლეობის ზრდა' },
  { value: 'better_sleep', label: 'ძილის ხარისხის გაუმჯობესება' },
];

export function formatEntryMetric(entry) {
  if (!entry) return '';
  switch (entry.category) {
    case 'meal':
      return `${entry.calories || 0} კკალ`;
    case 'water':
      return `${entry.waterMl || 0} მლ`;
    case 'sleep':
      return `${entry.sleepHours || 0} სთ`;
    case 'workout':
      return entry.calories
        ? `${entry.durationMinutes || 0} წთ · ${entry.calories} კკალ`
        : `${entry.durationMinutes || 0} წთ`;
    case 'mindfulness':
      return `${entry.durationMinutes || 0} წთ`;
    default:
      return '';
  }
}

export function formatDateKa(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const months = [
    'იან',
    'თებ',
    'მარ',
    'აპრ',
    'მაი',
    'ივნ',
    'ივლ',
    'აგვ',
    'სექ',
    'ოქტ',
    'ნოე',
    'დეკ',
  ];
  return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

export function formatShortDayKa(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  const days = ['კვ', 'ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ'];
  return days[d.getDay()];
}

export function toDateInputValue(dateValue = new Date()) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
}

export function computeBmi(heightCm, weightKg) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || !w || h < 100 || w < 30) return null;
  const value = w / Math.pow(h / 100, 2);
  let label = 'ნორმალური წონა';
  let colorClass = 'text-emerald-700 bg-emerald-50 border-emerald-200';
  if (value < 18.5) {
    label = 'წონის დეფიციტი';
    colorClass = 'text-sky-700 bg-sky-50 border-sky-200';
  } else if (value >= 25 && value < 30) {
    label = 'ჭარბი წონა';
    colorClass = 'text-amber-700 bg-amber-50 border-amber-200';
  } else if (value >= 30) {
    label = 'მაღალი BMI';
    colorClass = 'text-rose-700 bg-rose-50 border-rose-200';
  }
  return { value: value.toFixed(1), label, colorClass };
}
