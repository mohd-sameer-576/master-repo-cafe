import Expense from '../models/Expense.js';

export async function listExpenses(req, res, next) {
  try {
    const expenses = await Expense.find({ businessId: req.businessId }).sort({ expenseDate: -1 });
    res.json({ success: true, expenses });
  } catch (err) {
    next(err);
  }
}

export async function createExpense(req, res, next) {
  try {
    const expense = await Expense.create({
      ...req.body,
      businessId: req.businessId,
      staffId: req.user?._id,
    });
    res.status(201).json({ success: true, expense });
  } catch (err) {
    next(err);
  }
}

export async function deleteExpense(req, res, next) {
  try {
    const deleted = await Expense.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
}
