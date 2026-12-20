import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateHeldOrder,
  deleteHeldOrder,
} from '../controllers/orders.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('orders'));

router.get('/', checkPermission('orders:read'), listOrders);
router.get('/:id', checkPermission('orders:read'), getOrderById);
router.post('/', checkPermission('orders:write'), createOrder);
router.put('/:id', checkPermission('orders:write'), updateHeldOrder);
router.patch('/:id/status', checkPermission('orders:write'), updateOrderStatus);
router.delete('/:id', checkPermission('orders:write'), deleteHeldOrder);

export default router;
