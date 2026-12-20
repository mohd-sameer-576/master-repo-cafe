import { Router } from 'express';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  getQrMenuByToken,
  placeQrOrder,
  trackQrOrder,
} from '../controllers/qrOrdering.controller.js';

const router = Router();

router.use(checkModuleEnabled('qrOrdering'));

router.get('/menu/:qrToken', getQrMenuByToken);
router.post('/order/:qrToken', placeQrOrder);
router.get('/track', trackQrOrder);

export default router;
