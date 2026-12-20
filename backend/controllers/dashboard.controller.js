import Order from '../models/Order.js';
import Expense from '../models/Expense.js';
import InventoryItem from '../models/InventoryItem.js';
import Payment from '../models/Payment.js';

export async function getDashboardStats(req, res, next) {
  try {
    const businessId = req.businessId;
    const range = req.query.range || 'today'; // today | week | month

    const now = new Date();
    const startDate = new Date(now);
    if (range === 'today') {
      startDate.setHours(0, 0, 0, 0);
    } else if (range === 'week') {
      startDate.setDate(now.getDate() - 7);
      startDate.setHours(0, 0, 0, 0);
    } else {
      startDate.setDate(now.getDate() - 30);
      startDate.setHours(0, 0, 0, 0);
    }

    const [orders, expenses, lowStockItems, payments] = await Promise.all([
      Order.find({ businessId, createdAt: { $gte: startDate } }).lean(),
      Expense.find({ businessId, expenseDate: { $gte: startDate } }).lean(),
      InventoryItem.find({
        businessId,
        $expr: { $lte: ['$currentStock', '$minStockAlert'] },
      })
        .select('name currentStock minStockAlert unit')
        .limit(10)
        .lean(),
      Payment.find({ businessId, createdAt: { $gte: startDate }, status: 'completed' }).lean(),
    ]);

    const nonCancelled = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'held');
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

    const statusCounts = {
      pending: orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length,
      preparing: orders.filter((o) => o.status === 'preparing').length,
      ready: orders.filter((o) => o.status === 'ready').length,
      completed: orders.filter((o) => o.status === 'completed').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length,
    };

    // Best-selling products
    const productStats = new Map();
    for (const order of nonCancelled) {
      for (const item of order.items || []) {
        const key = String(item.productId);
        const existing = productStats.get(key) || { name: item.name, quantity: 0, revenue: 0 };
        existing.quantity += item.quantity;
        existing.revenue += item.totalPrice;
        productStats.set(key, existing);
      }
    }
    const bestSellingProducts = Array.from(productStats.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Payment breakdown
    const paymentMap = new Map();
    for (const p of payments) {
      paymentMap.set(p.method, (paymentMap.get(p.method) || 0) + p.amount);
    }
    const paymentBreakdown = Array.from(paymentMap.entries()).map(([method, amount]) => ({
      method: method.toUpperCase(),
      amount: Number(amount.toFixed(2)),
    }));

    // Daily sales chart (last 7 days)
    const chartMap = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const label = d.toISOString().slice(0, 10);
      chartMap.set(label, { date: label, sales: 0, orders: 0 });
    }
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);
    const weekOrders = await Order.find({
      businessId,
      createdAt: { $gte: sevenDaysAgo },
      status: { $nin: ['cancelled', 'held'] },
    }).lean();
    for (const o of weekOrders) {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      if (chartMap.has(key)) {
        const entry = chartMap.get(key);
        entry.sales = Number((entry.sales + o.grandTotal).toFixed(2));
        entry.orders += 1;
      }
    }

    res.json({
      success: true,
      stats: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders: orders.length,
        totalExpenses: Number(totalExpenses.toFixed(2)),
        estimatedProfit: Number((totalRevenue - totalExpenses).toFixed(2)),
        statusCounts,
        lowStockAlerts: lowStockItems,
        bestSellingProducts,
        paymentBreakdown,
        salesChart: Array.from(chartMap.values()),
        recentTransactions: orders.slice(0, 8),
      },
    });
  } catch (err) {
    next(err);
  }
}
