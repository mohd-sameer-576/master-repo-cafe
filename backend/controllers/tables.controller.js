import crypto from 'crypto';
import Table from '../models/Table.js';
import Order from '../models/Order.js';
import { emitBusinessEvent } from '../socket/index.js';

export async function listTables(req, res, next) {
  try {
    const tables = await Table.find({ businessId: req.businessId })
      .populate('currentOrderId', 'orderNumber grandTotal status paymentStatus')
      .sort({ floor: 1, tableNumber: 1 });
    res.json({ success: true, tables });
  } catch (err) {
    next(err);
  }
}

export async function createTable(req, res, next) {
  try {
    const qrToken = crypto.randomBytes(16).toString('hex');
    const table = await Table.create({
      ...req.body,
      businessId: req.businessId,
      qrToken,
    });
    emitBusinessEvent(req.businessId, 'table:updated', table);
    res.status(201).json({ success: true, table });
  } catch (err) {
    next(err);
  }
}

export async function updateTable(req, res, next) {
  try {
    const table = await Table.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    emitBusinessEvent(req.businessId, 'table:updated', table);
    res.json({ success: true, table });
  } catch (err) {
    next(err);
  }
}

export async function deleteTable(req, res, next) {
  try {
    const deleted = await Table.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Table not found' });
    res.json({ success: true, message: 'Table deleted' });
  } catch (err) {
    next(err);
  }
}

export async function transferTableOrder(req, res, next) {
  try {
    const { fromTableId, toTableId } = req.body;
    const fromTable = await Table.findOne({ _id: fromTableId, businessId: req.businessId });
    const toTable = await Table.findOne({ _id: toTableId, businessId: req.businessId });

    if (!fromTable || !toTable) {
      return res.status(404).json({ success: false, message: 'Source or target table not found' });
    }
    if (!fromTable.currentOrderId) {
      return res.status(400).json({ success: false, message: 'Source table has no active order' });
    }

    const orderId = fromTable.currentOrderId;
    await Order.findOneAndUpdate(
      { _id: orderId, businessId: req.businessId },
      { tableId: toTable._id, tableNumber: toTable.tableNumber }
    );

    fromTable.status = 'available';
    fromTable.currentOrderId = null;
    toTable.status = 'occupied';
    toTable.currentOrderId = orderId;

    await Promise.all([fromTable.save(), toTable.save()]);
    emitBusinessEvent(req.businessId, 'table:updated', { fromTableId, toTableId });

    res.json({ success: true, fromTable, toTable });
  } catch (err) {
    next(err);
  }
}
