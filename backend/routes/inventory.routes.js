import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listInventory,
  createInventoryItem,
  adjustInventoryStock,
  deleteInventoryItem,
} from '../controllers/inventory.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('inventory'));

router.get('/', checkPermission('inventory:read'), listInventory);
router.post('/', checkPermission('inventory:write'), createInventoryItem);
router.post('/:id/adjust', checkPermission('inventory:write'), adjustInventoryStock);
router.delete('/:id', checkPermission('inventory:write'), deleteInventoryItem);

export default router;
