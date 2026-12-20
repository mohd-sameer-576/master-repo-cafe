import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listTables,
  createTable,
  updateTable,
  deleteTable,
  transferTableOrder,
} from '../controllers/tables.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('tables'));

router.get('/', checkPermission('tables:read'), listTables);
router.post('/', checkPermission('tables:write'), createTable);
router.put('/:id', checkPermission('tables:write'), updateTable);
router.delete('/:id', checkPermission('tables:write'), deleteTable);
router.post('/transfer', checkPermission('tables:write'), transferTableOrder);

export default router;
