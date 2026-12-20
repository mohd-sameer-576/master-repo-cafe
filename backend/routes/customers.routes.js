import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listCustomers,
  createCustomer,
  updateCustomer,
  getCustomerOrders,
} from '../controllers/customers.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('customers'));

router.get('/', checkPermission('customers:read'), listCustomers);
router.post('/', checkPermission('customers:write'), createCustomer);
router.put('/:id', checkPermission('customers:write'), updateCustomer);
router.get('/:id/orders', checkPermission('customers:read'), getCustomerOrders);

export default router;
