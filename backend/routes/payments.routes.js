import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listPayments,
  recordOrderPayment,
  refundPayment,
  initiateOnlinePayment,
  verifyOnlinePayment,
} from '../controllers/payments.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('billing'));

router.get('/', checkPermission('orders:read'), listPayments);
router.post('/record', checkPermission('pos:write'), recordOrderPayment);
router.post('/:id/refund', checkPermission('pos:write'), refundPayment);
router.post('/online/initiate', checkPermission('pos:write'), initiateOnlinePayment);
router.post('/online/verify', checkPermission('pos:write'), verifyOnlinePayment);

export default router;
