import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import { listExpenses, createExpense, deleteExpense } from '../controllers/expenses.controller.js';

const router = Router();
router.use(authenticate, checkModuleEnabled('expenses'));

router.get('/', checkPermission('expenses:read'), listExpenses);
router.post('/', checkPermission('expenses:write'), createExpense);
router.delete('/:id', checkPermission('expenses:write'), deleteExpense);

export default router;
