import Order from '../models/Order.js';
import Table from '../models/Table.js';
import { createOrderService, updateHeldOrderService } from '../services/order.service.js';
import { emitOrderUpdate, emitBusinessEvent } from '../socket/index.js';
import { recordAuditLog } from '../utils/audit.js';

export async function listOrders(req, res, next) {
  try {
    const { status, orderType, orderSource, search, limit = 100 } = req.query;
    const filter = { businessId: req.businessId };
    if (status) filter.status = status;
    if (orderType) filter.orderType = orderType;
    if (orderSource) filter.orderSource = orderSource;
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { tableNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(Math.min(200, Number(limit) || 100));
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await Order.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
}

export async function createOrder(req, res, next) {
  try {
    const { order, duplicate } = await createOrderService({
      businessId: req.businessId,
      payload: req.body,
      user: req.user,
    });
    res.status(duplicate ? 200 : 201).json({ success: true, order, duplicate });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowed = ['held', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }

    const update = { status };
    if (status === 'preparing') update.prepStartedAt = new Date();
    if (status === 'completed') update.completedAt = new Date();

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      update,
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if ((status === 'completed' || status === 'cancelled') && order.tableId) {
      await Table.findOneAndUpdate(
        { _id: order.tableId, businessId: req.businessId },
        { status: 'available', currentOrderId: null }
      );
      emitBusinessEvent(req.businessId, 'table:updated', { tableId: order.tableId, status: 'available' });
    }

    emitOrderUpdate(req.businessId, order);
    await recordAuditLog({
      businessId: req.businessId,
      user: req.user,
      action: 'ORDER_STATUS_UPDATE',
      resource: 'Order',
      resourceId: order._id,
      details: { status },
      ipAddress: req.ip,
    });

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
}

export async function updateHeldOrder(req, res, next) {
  try {
    const { order } = await updateHeldOrderService({
      businessId: req.businessId,
      orderId: req.params.id,
      payload: req.body,
      user: req.user,
    });
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
}

export async function deleteHeldOrder(req, res, next) {
  try {
    const order = await Order.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.status !== 'held') {
      return res.status(400).json({ success: false, message: 'Only held orders can be deleted' });
    }

    await Order.deleteOne({ _id: order._id, businessId: req.businessId });
    emitBusinessEvent(req.businessId, 'order:deleted', { orderId: order._id });
    await recordAuditLog({
      businessId: req.businessId,
      user: req.user,
      action: 'HELD_ORDER_DELETE',
      resource: 'Order',
      resourceId: order._id,
      details: { orderNumber: order.orderNumber },
      ipAddress: req.ip,
    });

    res.json({ success: true, message: 'Held order deleted' });
  } catch (err) {
    next(err);
  }
}
