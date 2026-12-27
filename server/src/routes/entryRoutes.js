import { Router } from 'express';
import {
  createEntry,
  deleteEntry,
  getEntries,
  getEntryById,
  getStats,
  updateEntry,
} from '../controllers/entryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { createEntrySchema, updateEntrySchema } from '../utils/validators.js';

const router = Router();

router.use(protect);

router.get('/stats', getStats);
router.route('/').get(getEntries).post(validateBody(createEntrySchema), createEntry);
router
  .route('/:id')
  .get(getEntryById)
  .put(validateBody(updateEntrySchema), updateEntry)
  .delete(deleteEntry);

export default router;
