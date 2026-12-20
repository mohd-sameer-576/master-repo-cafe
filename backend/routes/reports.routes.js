import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import { getReportsSummary } from '../controllers/reports.controller.js';

const router = Router();
router.use(authenticate, checkModuleEnabled('reports'));

router.get('/summary', checkPermission('reports:read'), getReportsSummary);

export default router;
