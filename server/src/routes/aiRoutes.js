import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  clearHistory,
  generatePlan,
  getHistory,
  sendMessage,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { aiChatSchema, aiGenerateSchema } from '../utils/validators.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI მოთხოვნების ლიმიტი დროებით გადაჭარბებულია — სცადეთ ერთ წუთში',
  },
});

router.use(protect);

router.get('/history', getHistory);
router.delete('/history', clearHistory);
router.post('/chat', aiLimiter, validateBody(aiChatSchema), sendMessage);
router.post('/generate', aiLimiter, validateBody(aiGenerateSchema), generatePlan);

export default router;
