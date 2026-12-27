import { Router } from 'express';
import { updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { updateProfileSchema } from '../utils/validators.js';

const router = Router();

router.use(protect);
router.put('/profile', validateBody(updateProfileSchema), updateProfile);

export default router;
