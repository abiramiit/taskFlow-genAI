import { Router } from 'express';
import {
  breakdownGoal,
  recommendPriority,
  generateDescription,
  chatAssistant,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/breakdown', breakdownGoal);
router.post('/priority', recommendPriority);
router.post('/description', generateDescription);
router.post('/chat', chatAssistant);

export default router;
