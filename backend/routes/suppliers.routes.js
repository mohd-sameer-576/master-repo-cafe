import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from '../controllers/suppliers.controller.js';

const router = Router();
router.use(authenticate, checkModuleEnabled('suppliers'));

router.get('/', checkPermission('suppliers:read'), listSuppliers);
router.post('/', checkPermission('suppliers:write'), createSupplier);
router.put('/:id', checkPermission('suppliers:write'), updateSupplier);
router.delete('/:id', checkPermission('suppliers:write'), deleteSupplier);

export default router;
