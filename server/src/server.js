import { connectDB } from './config/db.js';
import { env, validateRequiredEnv } from './config/env.js';
import app from './app.js';

async function bootstrap() {
  validateRequiredEnv();
  await connectDB();

  const server = app.listen(env.port, () => {
    console.log(
      `[VitaFlow Server] გაშვებულია პორტზე ${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = (signal) => {
    console.log(`[VitaFlow Server] მიღებულია ${signal}, სერვერი იხურება...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[VitaFlow Server] გაშვების შეცდომა:', err.message);
  process.exit(1);
});
