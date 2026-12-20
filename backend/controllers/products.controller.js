import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { isCloudinaryConfigured, uploadImage } from '../config/integrations/cloudinary.js';
import { recordAuditLog } from '../utils/audit.js';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

async function resolveUploadedImage(file) {
  if (!file) return null;
  if (isCloudinaryConfigured) {
    return uploadImage(file.buffer, 'pos-products');
  }
  const ext = MIME_TO_EXT[file.mimetype] || 'png';
  const filename = `${crypto.randomUUID()}.${ext}`;
  const uploadDir = path.resolve('uploads', 'products');
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), file.buffer);
  return { url: `/uploads/products/${filename}`, publicId: '' };
}

function normalizeProductPayload(body) {
  const payload = { ...body };
  if (payload.price !== undefined) payload.price = Number(payload.price);
  if (payload.taxRate !== undefined) payload.taxRate = Number(payload.taxRate);
  if (payload.isAvailable !== undefined) {
    payload.isAvailable = payload.isAvailable === true || payload.isAvailable === 'true';
  }
  if (typeof payload.recipeIngredients === 'string') {
    try {
      payload.recipeIngredients = JSON.parse(payload.recipeIngredients);
    } catch {
      payload.recipeIngredients = [];
    }
  }
  return payload;
}

export async function listCategories(req, res, next) {
  try {
    const categories = await Category.find({ businessId: req.businessId }).sort({ sortOrder: 1, name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await Category.create({
      ...req.body,
      businessId: req.businessId,
    });
    res.status(201).json({ success: true, category });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, category });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const deleted = await Category.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
}

export async function listProducts(req, res, next) {
  try {
    const { categoryId, search, available } = req.query;
    const filter = { businessId: req.businessId };
    if (categoryId) filter.categoryId = categoryId;
    if (available === 'true') filter.isAvailable = true;
    if (available === 'false') filter.isAvailable = false;
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const products = await Product.find(filter)
      .populate('categoryId', 'name')
      .sort({ isFeatured: -1, name: 1 });
    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const payload = { ...normalizeProductPayload(req.body), businessId: req.businessId };
    const uploaded = await resolveUploadedImage(req.file);
    if (uploaded) {
      payload.imageUrl = uploaded.url;
      payload.imagePublicId = uploaded.publicId;
    }
    const product = await Product.create(payload);
    await recordAuditLog({
      businessId: req.businessId,
      user: req.user,
      action: 'PRODUCT_CREATE',
      resource: 'Product',
      resourceId: product._id,
      details: { name: product.name, price: product.price },
      ipAddress: req.ip,
    });
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const payload = normalizeProductPayload(req.body);
    const uploaded = await resolveUploadedImage(req.file);
    if (uploaded) {
      payload.imageUrl = uploaded.url;
      payload.imagePublicId = uploaded.publicId;
    }
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      payload,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const deleted = await Product.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}
