import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import { getDashboardStats } from '../controllers/dashboard.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('dashboard'));
router.get('/stats', checkPermission('dashboard:read'), getDashboardStats);

export default router;
