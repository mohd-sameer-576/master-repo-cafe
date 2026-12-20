import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getRolePermissions,
  updateRolePermissions,
} from '../controllers/staff.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('staff'));

router.get('/', checkPermission('staff:read'), listStaff);
router.post('/', authorize('owner', 'admin', 'manager'), createStaff);
router.put('/:id', authorize('owner', 'admin', 'manager'), updateStaff);
router.delete('/:id', authorize('owner', 'admin'), deleteStaff);

router.get('/roles/permissions', authorize('owner', 'admin'), getRolePermissions);
router.put('/roles/permissions', authorize('owner', 'admin'), updateRolePermissions);

export default router;
