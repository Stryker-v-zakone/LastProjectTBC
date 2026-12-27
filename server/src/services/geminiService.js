import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

let client = null;

function getGeminiClient() {
  if (!env.geminiApiKey) {
    throw new AppError(
      'Google Gemini API გასაღები არ არის კონფიგურირებული სერვერზე (GEMINI_API_KEY).',
      503
    );
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return client;
}

const GOAL_LABELS = {
  lose_weight: 'წონის ჯანსაღი კლება',
  maintain: 'წონისა და ბალანსის შენარჩუნება',
  build_muscle: 'კუნთოვანი მასის ზრდა',
  improve_energy: 'ენერგიისა და გამძლეობის გაუმჯობესება',
  better_sleep: 'ძილის ხარისხის გაუმჯობესება',
};

const ACTIVITY_LABELS = {
  sedentary: 'მჯდომარე',
  light: 'მსუბუქი აქტივობა (1-2 დღე/კვირა)',
  moderate: 'ზომიერი აქტივობა (3-4 დღე/კვირა)',
  active: 'აქტიური (5+ დღე/კვირა)',
  athlete: 'მაღალი ინტენსივობა / სპორტსმენი',
};

const CATEGORY_LABELS = {
  meal: 'კვება',
  workout: 'ვარჯიში',
  water: 'წყალი',
  sleep: 'ძილი',
  mindfulness: 'განტვირთვა/მედიტაცია',
};

function buildUserContext(user, recentEntries = []) {
  const p = user.profile || {};
  const g = user.goals || {};
  const bmi =
    p.heightCm && p.weightKg
      ? (p.weightKg / Math.pow(p.heightCm / 100, 2)).toFixed(1)
      : null;

  const lines = [
    `მომხმარებლის სახელი: ${user.name}`,
    `მთავარი მიზანი: ${GOAL_LABELS[p.primaryGoal] || 'ჯანსაღი ცხოვრების წესი'}`,
    `აქტივობის დონე: ${ACTIVITY_LABELS[p.activityLevel] || 'ზომიერი'}`,
    p.age ? `ასაკი: ${p.age}` : null,
    p.heightCm ? `სიმაღლე: ${p.heightCm} სმ` : null,
    p.weightKg ? `წონა: ${p.weightKg} კგ` : null,
    bmi ? `BMI: ${bmi}` : null,
    `დღიური მიზნები: კალორიები ${g.calories} კკალ, წყალი ${g.waterMl} მლ, ვარჯიში ${g.workoutMinutes} წთ, ძილი ${g.sleepHours} სთ.`,
  ].filter(Boolean);

  if (recentEntries.length > 0) {
    const totals = recentEntries.reduce(
      (acc, entry) => {
        acc.calories += entry.calories || 0;
        acc.waterMl += entry.waterMl || 0;
        acc.workoutMinutes +=
          entry.category === 'workout' ? entry.durationMinutes || 0 : 0;
        acc.sleepHours +=
          entry.category === 'sleep' ? entry.sleepHours || 0 : 0;
        acc.counts[entry.category] = (acc.counts[entry.category] || 0) + 1;
        return acc;
      },
      { calories: 0, waterMl: 0, workoutMinutes: 0, sleepHours: 0, counts: {} }
    );

    const summary = Object.entries(totals.counts)
      .map(([k, v]) => `${CATEGORY_LABELS[k] || k}: ${v} ჩანაწერი`)
      .join(', ');

    const latestList = recentEntries
      .slice(0, 12)
      .map((e) => {
        const d = new Date(e.date).toISOString().slice(0, 10);
        const metric =
          e.category === 'meal'
            ? `${e.calories} კკალ`
            : e.category === 'water'
              ? `${e.waterMl} მლ`
              : e.category === 'sleep'
                ? `${e.sleepHours} სთ`
                : `${e.durationMinutes} წთ`;
        return `- [${d}] ${CATEGORY_LABELS[e.category] || e.category}: ${e.title} (${metric})`;
      })
      .join('\n');

    lines.push(
      `\nბოლო 7 დღის შეჯამება (${recentEntries.length} ჩანაწერი): ${summary}.`,
      `ჯამი: კალორიები ${totals.calories} კკალ, წყალი ${totals.waterMl} მლ, ვარჯიში ${totals.workoutMinutes} წთ, ძილი ${totals.sleepHours.toFixed(1)} სთ.`,
      `უახლესი ჩანაწერები:\n${latestList}`
    );
  } else {
    lines.push('\nბოლო 7 დღეში მომხმარებელს ჯერ არ აქვს დამატებული ჩანაწერები.');
  }

  return lines.join('\n');
}

function buildSystemInstruction(user, recentEntries) {
  return [
    'შენ ხარ VitaFlow AI — მეგობრული, პრაქტიკული და სანდო ჯანსაღი ცხოვრების წესის კონსულტანტი.',
    'ყოველთვის უპასუხე გამართულ, ბუნებრივ ქართულ ენაზე.',
    'იყავი კონკრეტული, სტრუქტურირებული (გამოიყენე მოკლე პუნქტები და სათაურები) და ორიენტირებული მცირე, განხორციელებად ნაბიჯებზე.',
    'არ გასცე სამედიცინო დიაგნოზი და საჭიროების შემთხვევაში რბილად ურჩიე ექიმთან კონსულტაცია.',
    'პერსონალიზაციისთვის გამოიყენე მომხმარებლის შემდეგი კონტექსტი:',
    buildUserContext(user, recentEntries),
  ].join('\n\n');
}

function mapGeminiError(error) {
  if (error instanceof AppError) return error;
  const msg = String(error?.message || '').toLowerCase();
  if (msg.includes('api key') || msg.includes('api_key') || msg.includes('permission')) {
    return new AppError(
      'Gemini API გასაღები არასწორია ან არ აქვს წვდომა. შეამოწმეთ GEMINI_API_KEY სერვერზე.',
      502
    );
  }
  if (msg.includes('quota') || msg.includes('429') || msg.includes('rate limit')) {
    return new AppError(
      'AI სერვისის ლიმიტი დროებით ამოიწურა — სცადეთ ცოტა ხანში.',
      429
    );
  }
  return new AppError(
    'AI ასისტენტთან კავშირი ვერ მოხერხდა. სცადეთ თავიდან.',
    502
  );
}

export async function chatWithCoach({ user, recentEntries, history, message }) {
  try {
    const ai = getGeminiClient();
    const systemInstruction = buildSystemInstruction(user, recentEntries);

    const recentHistoryText = history
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'მომხმარებელი' : 'ასისტენტი'}: ${m.content}`)
      .join('\n\n');

    const prompt = recentHistoryText
      ? `წინა დიალოგი:\n${recentHistoryText}\n\nმომხმარებლის ახალი შეკითხვა:\n${message}`
      : message;

    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 1200,
      },
    });

    const text = response?.text?.trim();
    if (!text) {
      throw new AppError('AI ასისტენტმა ცარიელი პასუხი დააბრუნა.', 502);
    }
    return text;
  } catch (error) {
    throw mapGeminiError(error);
  }
}

export async function generateWellnessPlan({
  user,
  recentEntries,
  type,
  preferences = '',
}) {
  const promptMap = {
    'meal-plan': `შექმენი ჩემი მიზნებისა და დღიური კალორიების შესაბამისი დაბალანსებული 1 დღის კვების გეგმა (საუზმე, ლანჩი, ვახშამი, 2 ჯანსაღი წახემსება) სავარაუდო კალორიებით, მარტივი ინგრედიენტებითა და წყლის რეკომენდაციით.${preferences ? ` დამატებითი სურვილები: ${preferences}` : ''}`,
    'workout-plan': `შექმენი ჩემი აქტივობის დონისა და მიზნის შესაბამისი ეფექტური ვარჯიშის რუტინა (გახურება, ძირითადი ბლოკი გამეორებებით/დროით, გაწელვა) და უსაფრთხოების მოკლე რჩევები.${preferences ? ` დამატებითი სურვილები: ${preferences}` : ''}`,
    'weekly-analysis': `გაანალიზე ჩემი ბოლო 7 დღის ჯანსაღი ჩვევების ჩანაწერები: აღნიშნე ძლიერი მხარეები, რა აკლია ბალანსს და მომეცი 3 კონკრეტული, მოტივაციური ნაბიჯი მომდევნო კვირისთვის.${preferences ? ` ყურადღება გაამახვილე: ${preferences}` : ''}`,
  };

  const userPrompt = promptMap[type];
  if (!userPrompt) {
    throw new AppError('არასწორი გენერაციის ტიპი', 400);
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: userPrompt,
      config: {
        systemInstruction: buildSystemInstruction(user, recentEntries),
        temperature: 0.7,
        maxOutputTokens: 1600,
      },
    });

    const text = response?.text?.trim();
    if (!text) {
      throw new AppError('AI ასისტენტმა ცარიელი პასუხი დააბრუნა.', 502);
    }
    return { prompt: userPrompt, reply: text };
  } catch (error) {
    throw mapGeminiError(error);
  }
}
