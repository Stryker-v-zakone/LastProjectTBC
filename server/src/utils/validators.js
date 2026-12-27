import { z } from 'zod';

export const CATEGORIES = ['meal', 'workout', 'water', 'sleep', 'mindfulness'];
export const INTENSITIES = ['low', 'medium', 'high'];
export const MOODS = ['energized', 'good', 'neutral', 'tired', 'stressed'];
export const ACTIVITY_LEVELS = ['sedentary', 'light', 'moderate', 'active', 'athlete'];
export const PRIMARY_GOALS = ['lose_weight', 'maintain', 'build_muscle', 'improve_energy', 'better_sleep'];

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'სახელი აუცილებელია' })
    .trim()
    .min(2, 'სახელი უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს')
    .max(60, 'სახელი არ უნდა აღემატებოდეს 60 სიმბოლოს'),
  email: z
    .string({ required_error: 'ელ-ფოსტა აუცილებელია' })
    .trim()
    .email('შეიყვანეთ სწორი ელ-ფოსტის მისამართი')
    .toLowerCase(),
  password: z
    .string({ required_error: 'პაროლი აუცილებელია' })
    .min(8, 'პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს')
    .max(72, 'პაროლი არ უნდა აღემატებოდეს 72 სიმბოლოს'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'ელ-ფოსტა აუცილებელია' })
    .trim()
    .email('შეიყვანეთ სწორი ელ-ფოსტის მისამართი')
    .toLowerCase(),
  password: z
    .string({ required_error: 'პაროლი აუცილებელია' })
    .min(1, 'პაროლი აუცილებელია'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'სახელი მინიმუმ 2 სიმბოლო').max(60).optional(),
  profile: z
    .object({
      age: z.coerce.number().int().min(12, 'ასაკი მინ. 12').max(120, 'ასაკი მაქს. 120').nullable().optional(),
      heightCm: z.coerce.number().min(100, 'სიმაღლე მინ. 100 სმ').max(250, 'სიმაღლე მაქს. 250 სმ').nullable().optional(),
      weightKg: z.coerce.number().min(30, 'წონა მინ. 30 კგ').max(300, 'წონა მაქს. 300 კგ').nullable().optional(),
      activityLevel: z.enum(ACTIVITY_LEVELS).optional(),
      primaryGoal: z.enum(PRIMARY_GOALS).optional(),
    })
    .optional(),
  goals: z
    .object({
      calories: z.coerce.number().int().min(800, 'მინ. 800 კკალ').max(8000, 'მაქს. 8000 კკალ').optional(),
      waterMl: z.coerce.number().int().min(500, 'მინ. 500 მლ').max(10000, 'მაქს. 10000 მლ').optional(),
      workoutMinutes: z.coerce.number().int().min(5, 'მინ. 5 წთ').max(480, 'მაქს. 480 წთ').optional(),
      sleepHours: z.coerce.number().min(4, 'მინ. 4 სთ').max(14, 'მაქს. 14 სთ').optional(),
    })
    .optional(),
});

const entryBaseSchema = z.object({
  title: z
    .string({ required_error: 'სათაური აუცილებელია' })
    .trim()
    .min(2, 'სათაური უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს')
    .max(100, 'სათაური არ უნდა აღემატებოდეს 100 სიმბოლოს'),
  category: z.enum(CATEGORIES, {
    required_error: 'აირჩიეთ კატეგორია',
    invalid_type_error: 'არასწორი კატეგორია',
  }),
  date: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), 'არასწორი თარიღის ფორმატი')
    .optional(),
  calories: z.coerce.number().min(0, 'უარყოფითი მნიშვნელობა დაუშვებელია').max(10000).optional(),
  waterMl: z.coerce.number().min(0, 'უარყოფითი მნიშვნელობა დაუშვებელია').max(10000).optional(),
  durationMinutes: z.coerce.number().min(0, 'უარყოფითი მნიშვნელობა დაუშვებელია').max(1440).optional(),
  sleepHours: z.coerce.number().min(0, 'უარყოფითი მნიშვნელობა დაუშვებელია').max(24).optional(),
  intensity: z.enum(INTENSITIES).nullable().optional(),
  mood: z.enum(MOODS).optional(),
  completed: z.boolean().optional(),
  notes: z.string().trim().max(1000, 'შენიშვნა არ უნდა აღემატებოდეს 1000 სიმბოლოს').optional(),
});

export const createEntrySchema = entryBaseSchema;
export const updateEntrySchema = entryBaseSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'განახლებისთვის საჭიროა მინიმუმ ერთი ველის გადაცემა' }
);

export const aiChatSchema = z.object({
  message: z
    .string({ required_error: 'შეიყვანეთ შეკითხვა' })
    .trim()
    .min(2, 'შეკითხვა უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს')
    .max(1500, 'შეკითხვა არ უნდა აღემატებოდეს 1500 სიმბოლოს'),
});

export const aiGenerateSchema = z.object({
  type: z.enum(['meal-plan', 'workout-plan', 'weekly-analysis'], {
    required_error: 'აირჩიეთ გენერაციის ტიპი',
  }),
  preferences: z.string().trim().max(600, 'მაქსიმუმ 600 სიმბოლო').optional(),
});
