import Customer from '../models/Customer.js';
import Order from '../models/Order.js';

export async function listCustomers(req, res, next) {
  try {
    const customers = await Customer.find({ businessId: req.businessId }).sort({ totalSpent: -1 });
    res.json({ success: true, customers });
  } catch (err) {
    next(err);
  }
}

export async function createCustomer(req, res, next) {
  try {
    const customer = await Customer.create({ ...req.body, businessId: req.businessId });
    res.status(201).json({ success: true, customer });
  } catch (err) {
    next(err);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
    res.json({ success: true, customer });
  } catch (err) {
    next(err);
  }
}

export async function getCustomerOrders(req, res, next) {
  try {
    const orders = await Order.find({
      businessId: req.businessId,
      customerId: req.params.id,
    }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
}
