import Supplier from '../models/Supplier.js';

export async function listSuppliers(req, res, next) {
  try {
    const suppliers = await Supplier.find({ businessId: req.businessId }).sort({ name: 1 });
    res.json({ success: true, suppliers });
  } catch (err) {
    next(err);
  }
}

export async function createSupplier(req, res, next) {
  try {
    const supplier = await Supplier.create({ ...req.body, businessId: req.businessId });
    res.status(201).json({ success: true, supplier });
  } catch (err) {
    next(err);
  }
}

export async function updateSupplier(req, res, next) {
  try {
    const supplier = await Supplier.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
    res.json({ success: true, supplier });
  } catch (err) {
    next(err);
  }
}

export async function deleteSupplier(req, res, next) {
  try {
    const deleted = await Supplier.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Supplier not found' });
    res.json({ success: true, message: 'Supplier deleted' });
  } catch (err) {
    next(err);
  }
}
