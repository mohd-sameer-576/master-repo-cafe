import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import {
  listOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  validateOfferCode,
} from '../controllers/offers.controller.js';

const router = Router();
router.use(authenticate, checkModuleEnabled('offers'));

router.get('/', checkPermission('offers:read'), listOffers);
router.post('/', checkPermission('offers:write'), createOffer);
router.put('/:id', checkPermission('offers:write'), updateOffer);
router.delete('/:id', checkPermission('offers:write'), deleteOffer);
router.post('/validate', checkPermission('offers:read'), validateOfferCode);

export default router;
