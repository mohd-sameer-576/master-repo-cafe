import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Offer from '../models/Offer.js';
import Table from '../models/Table.js';
import InventoryItem from '../models/InventoryItem.js';
import Customer from '../models/Customer.js';
import Payment from '../models/Payment.js';
import BusinessSettings from '../models/BusinessSettings.js';
import { emitOrderUpdate, emitBusinessEvent } from '../socket/index.js';

const ORDER_TYPE_PREFIX = {
  'dine-in': 'DI',
  takeaway: 'TA',
  delivery: 'DL',
};

async function generateOrderAndInvoiceNumbers(businessId, orderType = 'dine-in') {
  const settings = await BusinessSettings.findOneAndUpdate(
    { businessId },
    { $inc: { invoiceCounter: 1 } },
    { upsert: true, new: true }
  );
  const seq = settings.invoiceCounter || 1001;
  const prefix = settings.invoicePrefix || 'INV';
  const typePrefix = ORDER_TYPE_PREFIX[orderType] || 'ORD';
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return {
    orderNumber: `${typePrefix}-${datePart}-${seq}`,
    invoiceNumber: `${prefix}-${seq}`,
  };
}

async function computeOrderDetails({ businessId, payload, user }) {
  const productIds = payload.items.map((i) => i.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    businessId,
  });

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  let subtotal = 0;
  let taxAmount = 0;
  const computedItems = [];

  for (const reqItem of payload.items) {
    const product = productMap.get(String(reqItem.productId));
    if (!product) {
      const err = new Error(`Product not found: ${reqItem.productId}`);
      err.statusCode = 400;
      throw err;
    }

    const quantity = Math.max(1, Number(reqItem.quantity) || 1);
    let unitPrice = product.price;

    if (reqItem.variation?.name) {
      const matchedVar = product.variations.find((v) => v.name === reqItem.variation.name);
      if (matchedVar) unitPrice = matchedVar.price;
    }

    // Custom price override only allowed for owner/admin/manager
    if (
      typeof reqItem.customPrice === 'number' &&
      reqItem.customPrice >= 0 &&
      user &&
      ['owner', 'admin', 'manager'].includes(user.role)
    ) {
      unitPrice = reqItem.customPrice;
    }

    const validAddons = [];
    let addonsTotal = 0;
    if (Array.isArray(reqItem.addons)) {
      for (const a of reqItem.addons) {
        const matchedAddon = product.addons.find((pa) => pa.name === a.name);
        if (matchedAddon) {
          validAddons.push({ name: matchedAddon.name, price: matchedAddon.price });
          addonsTotal += matchedAddon.price;
        }
      }
    }

    const lineSubtotal = (unitPrice + addonsTotal) * quantity;
    const taxRate = product.taxRate ?? 5;
    const lineTax = Number(((lineSubtotal * taxRate) / 100).toFixed(2));
    const lineTotal = Number((lineSubtotal + lineTax).toFixed(2));

    subtotal += lineSubtotal;
    taxAmount += lineTax;

    computedItems.push({
      productId: product._id,
      name: product.name,
      quantity,
      unitPrice: unitPrice + addonsTotal,
      variation: reqItem.variation,
      addons: validAddons,
      specialInstructions: reqItem.specialInstructions,
      taxRate,
      taxAmount: lineTax,
      totalPrice: lineTotal,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  taxAmount = Number(taxAmount.toFixed(2));

  // Discount / Coupon calculation
  let discountAmount = Number(payload.discountAmount) || 0;
  if (payload.couponCode) {
    const now = new Date();
    const offer = await Offer.findOne({
      businessId,
      code: payload.couponCode.toUpperCase(),
      isActive: true,
      startDate: { $lte: now },
      $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
    });
    if (offer && subtotal >= (offer.minPurchaseAmount || 0)) {
      if (offer.type === 'percentage') {
        discountAmount = (subtotal * offer.value) / 100;
        if (offer.maxDiscountAmount > 0) {
          discountAmount = Math.min(discountAmount, offer.maxDiscountAmount);
        }
      } else if (offer.type === 'flat') {
        discountAmount = offer.value;
      }
      offer.usageCount += 1;
      await offer.save();
    }
  }

  discountAmount = Number(Math.min(discountAmount, subtotal + taxAmount).toFixed(2));
  const grandTotal = Number(Math.max(0, subtotal + taxAmount - discountAmount).toFixed(2));

  const payments = [];
  let paidSum = 0;
  if (Array.isArray(payload.payments) && payload.payments.length > 0) {
    for (const p of payload.payments) {
      if (p.amount > 0 && ['cash', 'upi', 'card', 'online'].includes(p.method)) {
        payments.push({
          method: p.method,
          amount: Number(p.amount),
          transactionId: p.transactionId,
          paidAt: new Date(),
        });
        paidSum += Number(p.amount);
      }
    }
  }

  let paymentStatus = 'unpaid';
  if (paidSum >= grandTotal && grandTotal > 0) paymentStatus = 'paid';
  else if (paidSum > 0) paymentStatus = 'partial';

  let tableNumber = payload.tableNumber;
  if (payload.tableId) {
    const table = await Table.findOne({ _id: payload.tableId, businessId });
    if (table) {
      tableNumber = table.tableNumber;
    }
  }

  return {
    productMap,
    computedItems,
    subtotal,
    taxAmount,
    discountAmount,
    grandTotal,
    payments,
    paymentStatus,
    tableNumber,
  };
}

async function applyOrderSideEffects({ businessId, order, computedItems, productMap, payments, payload, user }) {
  for (const p of payments) {
    await Payment.create({
      businessId,
      orderId: order._id,
      orderNumber: order.orderNumber,
      method: p.method,
      amount: p.amount,
      transactionId: p.transactionId,
      status: 'completed',
      staffId: user?._id,
    });
  }

  if (payload.tableId && order.status !== 'held') {
    await Table.findOneAndUpdate(
      { _id: payload.tableId, businessId },
      { status: 'occupied', currentOrderId: order._id }
    );
    emitBusinessEvent(businessId, 'table:updated', { tableId: payload.tableId, status: 'occupied' });
  }

  if (order.status !== 'held') {
    for (const item of computedItems) {
      const product = productMap.get(String(item.productId));
      if (product?.recipeIngredients?.length) {
        for (const ing of product.recipeIngredients) {
          const deductQty = ing.quantity * item.quantity;
          await InventoryItem.findOneAndUpdate(
            { _id: ing.inventoryItemId, businessId },
            {
              $inc: { currentStock: -deductQty },
              $push: {
                logs: {
                  type: 'order_deduction',
                  quantity: -deductQty,
                  note: `Order ${order.orderNumber}`,
                  staffId: user?._id,
                },
              },
            }
          );
        }
      }
    }
  }

  if (payload.customerId && order.paymentStatus === 'paid') {
    const pointsEarned = Math.floor(order.grandTotal / 100);
    await Customer.findOneAndUpdate(
      { _id: payload.customerId, businessId },
      {
        $inc: {
          totalSpent: order.grandTotal,
          visitCount: 1,
          loyaltyPoints: pointsEarned,
        },
      }
    );
  }

  emitOrderUpdate(businessId, order);
}

export async function createOrderService({ businessId, payload, user }) {
  if (payload.clientOrderUuid) {
    const existing = await Order.findOne({
      businessId,
      clientOrderUuid: payload.clientOrderUuid,
    });
    if (existing) {
      return { order: existing, duplicate: true };
    }
  }

  const computed = await computeOrderDetails({ businessId, payload, user });
  const { orderNumber, invoiceNumber } = await generateOrderAndInvoiceNumbers(
    businessId,
    payload.orderType || 'dine-in'
  );

  const order = await Order.create({
    businessId,
    orderNumber,
    invoiceNumber,
    ...(payload.clientOrderUuid ? { clientOrderUuid: payload.clientOrderUuid } : {}),
    orderType: payload.orderType || 'dine-in',
    orderSource: payload.orderSource || 'pos',
    status: payload.status || 'pending',
    items: computed.computedItems,
    subtotal: computed.subtotal,
    taxAmount: computed.taxAmount,
    discountAmount: computed.discountAmount,
    couponCode: payload.couponCode,
    grandTotal: computed.grandTotal,
    paymentStatus: computed.paymentStatus,
    payments: computed.payments,
    tableId: payload.tableId || undefined,
    tableNumber: computed.tableNumber,
    customerId: payload.customerId || undefined,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    staffId: user?._id,
    notes: payload.notes,
    priority: payload.priority || 'normal',
  });

  await applyOrderSideEffects({
    businessId,
    order,
    computedItems: computed.computedItems,
    productMap: computed.productMap,
    payments: computed.payments,
    payload,
    user,
  });

  return { order, duplicate: false };
}

export async function updateHeldOrderService({ businessId, orderId, payload, user }) {
  const existing = await Order.findOne({ _id: orderId, businessId });
  if (!existing) {
    const err = new Error('Order not found');
    err.statusCode = 404;
    throw err;
  }
  if (existing.status !== 'held') {
    const err = new Error('Only held orders can be resumed or edited');
    err.statusCode = 400;
    throw err;
  }

  const computed = await computeOrderDetails({ businessId, payload, user });

  existing.orderType = payload.orderType || existing.orderType;
  existing.status = payload.status || 'confirmed';
  existing.items = computed.computedItems;
  existing.subtotal = computed.subtotal;
  existing.taxAmount = computed.taxAmount;
  existing.discountAmount = computed.discountAmount;
  existing.couponCode = payload.couponCode;
  existing.grandTotal = computed.grandTotal;
  existing.paymentStatus = computed.paymentStatus;
  existing.payments = computed.payments;
  existing.tableId = payload.tableId || undefined;
  existing.tableNumber = computed.tableNumber;
  existing.customerName = payload.customerName;
  existing.customerPhone = payload.customerPhone;
  existing.notes = payload.notes;
  existing.staffId = user?._id || existing.staffId;

  await existing.save();

  await applyOrderSideEffects({
    businessId,
    order: existing,
    computedItems: computed.computedItems,
    productMap: computed.productMap,
    payments: computed.payments,
    payload,
    user,
  });

  return { order: existing };
}
