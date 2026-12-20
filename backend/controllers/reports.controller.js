import Order from '../models/Order.js';
import Expense from '../models/Expense.js';
import Payment from '../models/Payment.js';
import InventoryItem from '../models/InventoryItem.js';

export async function getReportsSummary(req, res, next) {
  try {
    const businessId = req.businessId;
    const { from, to } = req.query;

    const dateFilter = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      dateFilter.$lte = end;
    }

    const orderQuery = { businessId, status: { $ne: 'cancelled' } };
    const expenseQuery = { businessId };
    const paymentQuery = { businessId, status: 'completed' };

    if (Object.keys(dateFilter).length > 0) {
      orderQuery.createdAt = dateFilter;
      expenseQuery.expenseDate = dateFilter;
      paymentQuery.createdAt = dateFilter;
    }

    const [orders, expenses, payments, inventory] = await Promise.all([
      Order.find(orderQuery).lean(),
      Expense.find(expenseQuery).lean(),
      Payment.find(paymentQuery).lean(),
      InventoryItem.find({ businessId }).lean(),
    ]);

    const grossSales = orders.reduce((s, o) => s + (o.subtotal || 0), 0);
    const totalTax = orders.reduce((s, o) => s + (o.taxAmount || 0), 0);
    const totalDiscounts = orders.reduce((s, o) => s + (o.discountAmount || 0), 0);
    const netRevenue = orders.reduce((s, o) => s + (o.grandTotal || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + (e.amount || 0), 0);
    const netProfit = netRevenue - totalExpenses;

    // Product-wise breakdown
    const productMap = new Map();
    for (const o of orders) {
      for (const item of o.items || []) {
        const prev = productMap.get(item.name) || { name: item.name, quantity: 0, revenue: 0 };
        prev.quantity += item.quantity;
        prev.revenue += item.totalPrice;
        productMap.set(item.name, prev);
      }
    }

    // Payment method breakdown
    const payMap = new Map();
    for (const p of payments) {
      payMap.set(p.method, (payMap.get(p.method) || 0) + p.amount);
    }

    // Inventory valuation
    const inventoryValuation = inventory.reduce(
      (s, i) => s + (i.currentStock || 0) * (i.costPerUnit || 0),
      0
    );

    res.json({
      success: true,
      report: {
        summary: {
          orderCount: orders.length,
          grossSales: Number(grossSales.toFixed(2)),
          totalTax: Number(totalTax.toFixed(2)),
          totalDiscounts: Number(totalDiscounts.toFixed(2)),
          netRevenue: Number(netRevenue.toFixed(2)),
          totalExpenses: Number(totalExpenses.toFixed(2)),
          netProfit: Number(netProfit.toFixed(2)),
          inventoryValuation: Number(inventoryValuation.toFixed(2)),
        },
        productSales: Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue),
        paymentSales: Array.from(payMap.entries()).map(([method, amount]) => ({
          method,
          amount: Number(amount.toFixed(2)),
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}
