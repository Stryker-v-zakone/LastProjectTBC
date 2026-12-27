import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
};

export function validateRequiredEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (missing.length > 0) {
    console.error(
      `[ENV ERROR] აკლია სავალდებულო გარემოს ცვლადები: ${missing.join(', ')}`
    );
    console.error('შექმენით server/.env ფაილი server/.env.example-ის მიხედვით.');
    process.exit(1);
  }
  if (env.jwtSecret.length < 16) {
    console.warn(
      '[ENV WARNING] JWT_SECRET ძალიან მოკლეა — რეკომენდებულია მინიმუმ 32 სიმბოლო.'
    );
  }
  if (!env.geminiApiKey) {
    console.warn(
      '[ENV WARNING] GEMINI_API_KEY არ არის მითითებული — AI ასისტენტის მარშრუტები დააბრუნებს 503 შეცდომას.'
    );
  }
}
