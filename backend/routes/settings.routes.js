import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { getSettings, updateSettings, getAuditLogs } from '../controllers/settings.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', getSettings);
router.put('/', authorize('owner', 'admin', 'manager'), updateSettings);
router.get('/audit-logs', authorize('owner', 'admin'), getAuditLogs);

export default router;
