import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { checkPermission } from '../middleware/checkPermission.js';
import { checkModuleEnabled } from '../middleware/checkModuleEnabled.js';
import { uploadImageMiddleware } from '../middleware/uploadValidator.js';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/products.controller.js';

const router = Router();

router.use(authenticate, checkModuleEnabled('products'));

router.get('/categories', checkPermission('products:read'), listCategories);
router.post('/categories', checkPermission('products:write'), createCategory);
router.put('/categories/:id', checkPermission('products:write'), updateCategory);
router.delete('/categories/:id', checkPermission('products:write'), deleteCategory);

router.get('/', checkPermission('products:read'), listProducts);
router.post('/', checkPermission('products:write'), uploadImageMiddleware.single('image'), createProduct);
router.put('/:id', checkPermission('products:write'), uploadImageMiddleware.single('image'), updateProduct);
router.delete('/:id', checkPermission('products:write'), deleteProduct);

export default router;
