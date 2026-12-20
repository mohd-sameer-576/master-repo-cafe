import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import Table from '../models/Table.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import BusinessSettings from '../models/BusinessSettings.js';
import { createOrderService } from '../services/order.service.js';

const QR_SESSION_TTL_SECONDS = 20 * 60; // 20 minutes

/**
 * Public QR Menu Lookup: resolves table strictly via its unguessable qrToken
 * and issues a 20-minute self-ordering session token.
 */
export async function getQrMenuByToken(req, res, next) {
  try {
    const { qrToken } = req.params;
    const table = await Table.findOne({ qrToken }).lean();
    if (!table) {
      return res.status(404).json({ success: false, message: 'Invalid or expired table QR code' });
    }

    const [categories, products, settings] = await Promise.all([
      Category.find({ businessId: table.businessId, isActive: true }).sort({ sortOrder: 1, name: 1 }).lean(),
      Product.find({ businessId: table.businessId, isAvailable: true }).populate('categoryId', 'name').lean(),
      BusinessSettings.findOne({ businessId: table.businessId }).lean(),
    ]);

    const qrSessionToken = jwt.sign(
      { qrToken, businessId: table.businessId, type: 'qr_session' },
      env.jwtAccessSecret,
      { expiresIn: QR_SESSION_TTL_SECONDS }
    );
    const sessionExpiresAt = new Date(Date.now() + QR_SESSION_TTL_SECONDS * 1000).toISOString();

    res.json({
      success: true,
      qrSessionToken,
      sessionExpiresAt,
      table: {
        tableNumber: table.tableNumber,
        floor: table.floor,
        capacity: table.capacity,
      },
      business: settings
        ? { businessName: settings.businessName, currencySymbol: settings.currencySymbol }
        : { businessName: 'Cafe & Restaurant', currencySymbol: '₹' },
      categories,
      products,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Public QR Order Placement: binds strictly to the table resolved by qrToken
 * and enforces the 20-minute QR ordering window.
 */
export async function placeQrOrder(req, res, next) {
  try {
    const { qrToken } = req.params;
    const { items, customerName, customerPhone, notes, paymentMethod, qrSessionToken } = req.body;

    if (!qrSessionToken) {
      return res.status(403).json({
        success: false,
        message: 'Self-ordering session missing. Please scan the table QR code again.',
      });
    }

    try {
      const decoded = jwt.verify(qrSessionToken, env.jwtAccessSecret);
      if (decoded.type !== 'qr_session' || decoded.qrToken !== qrToken) {
        return res.status(403).json({
          success: false,
          message: 'Invalid self-ordering session. Please scan the table QR code again.',
        });
      }
    } catch {
      return res.status(403).json({
        success: false,
        message: 'Your 20-minute self-ordering session has expired. Please scan the table QR code again.',
      });
    }

    const table = await Table.findOne({ qrToken });
    if (!table) {
      return res.status(404).json({ success: false, message: 'Invalid or expired table QR code' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart cannot be empty' });
    }

    const { order } = await createOrderService({
      businessId: table.businessId,
      payload: {
        items,
        orderType: 'dine-in',
        orderSource: 'qr',
        status: 'pending',
        tableId: table._id,
        tableNumber: table.tableNumber,
        customerName,
        customerPhone,
        notes,
        payments: paymentMethod === 'cash' ? [] : [], // Cash-at-counter or online verified separately
      },
      user: null,
    });

    res.status(201).json({
      success: true,
      order: {
        _id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        grandTotal: order.grandTotal,
        tableNumber: order.tableNumber,
        items: order.items,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Public QR Order Status Tracking: requires both orderId and matching orderNumber.
 */
export async function trackQrOrder(req, res, next) {
  try {
    const { orderId, orderNumber } = req.query;
    const order = await Order.findOne({ _id: orderId, orderNumber }).select(
      'orderNumber status items subtotal taxAmount grandTotal tableNumber createdAt updatedAt'
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
}
