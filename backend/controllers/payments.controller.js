import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import {
  createPaymentOrder,
  verifyRazorpaySignature,
  paymentProviders,
} from '../config/integrations/payments.js';
import { emitOrderUpdate } from '../socket/index.js';
import { recordAuditLog } from '../utils/audit.js';

export async function listPayments(req, res, next) {
  try {
    const payments = await Payment.find({ businessId: req.businessId })
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ success: true, payments });
  } catch (err) {
    next(err);
  }
}

export async function recordOrderPayment(req, res, next) {
  try {
    const { orderId, method, amount, transactionId } = req.body;
    const order = await Order.findOne({ _id: orderId, businessId: req.businessId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const payAmount = Number(amount);
    if (!payAmount || payAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Payment amount must be positive' });
    }

    const payment = await Payment.create({
      businessId: req.businessId,
      orderId: order._id,
      orderNumber: order.orderNumber,
      method,
      amount: payAmount,
      transactionId,
      status: 'completed',
      staffId: req.user?._id,
    });

    order.payments.push({ method, amount: payAmount, transactionId, paidAt: new Date() });
    const totalPaid = order.payments.reduce((acc, p) => acc + p.amount, 0);
    order.paymentStatus = totalPaid >= order.grandTotal ? 'paid' : 'partial';
    await order.save();

    emitOrderUpdate(req.businessId, order);
    res.status(201).json({ success: true, payment, order });
  } catch (err) {
    next(err);
  }
}

export async function refundPayment(req, res, next) {
  try {
    const { reason } = req.body;
    const payment = await Payment.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (payment.status === 'refunded') {
      return res.status(400).json({ success: false, message: 'Payment already refunded' });
    }

    payment.status = 'refunded';
    payment.refundedAmount = payment.amount;
    payment.refundReason = reason || 'Customer refund';
    await payment.save();

    await Order.findOneAndUpdate(
      { _id: payment.orderId, businessId: req.businessId },
      { paymentStatus: 'refunded' }
    );

    await recordAuditLog({
      businessId: req.businessId,
      user: req.user,
      action: 'PAYMENT_REFUND',
      resource: 'Payment',
      resourceId: payment._id,
      details: { amount: payment.amount, reason },
      ipAddress: req.ip,
    });

    res.json({ success: true, payment });
  } catch (err) {
    next(err);
  }
}

export async function initiateOnlinePayment(req, res, next) {
  try {
    const { orderId, provider = 'razorpay' } = req.body;
    if (!paymentProviders[provider]?.configured) {
      return res.status(400).json({
        success: false,
        message: `Payment provider "${provider}" is not configured.`,
      });
    }

    const order = await Order.findOne({ _id: orderId, businessId: req.businessId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const gatewayOrder = await createPaymentOrder({
      provider,
      amount: order.grandTotal,
      receipt: order.orderNumber,
    });

    res.json({ success: true, gatewayOrder, keyId: paymentProviders[provider].keyId });
  } catch (err) {
    next(err);
  }
}

export async function verifyOnlinePayment(req, res, next) {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const isValid = verifyRazorpaySignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    });

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    const order = await Order.findOne({ _id: orderId, businessId: req.businessId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Prevent duplicate payment processing
    const existing = await Payment.findOne({ transactionId: razorpayPaymentId, businessId: req.businessId });
    if (existing) {
      return res.json({ success: true, payment: existing, order, duplicate: true });
    }

    const payment = await Payment.create({
      businessId: req.businessId,
      orderId: order._id,
      orderNumber: order.orderNumber,
      method: 'online',
      provider: 'razorpay',
      amount: order.grandTotal,
      transactionId: razorpayPaymentId,
      status: 'completed',
      staffId: req.user?._id,
    });

    order.payments.push({
      method: 'online',
      amount: order.grandTotal,
      transactionId: razorpayPaymentId,
      paidAt: new Date(),
    });
    order.paymentStatus = 'paid';
    await order.save();

    emitOrderUpdate(req.businessId, order);
    res.json({ success: true, payment, order });
  } catch (err) {
    next(err);
  }
}
