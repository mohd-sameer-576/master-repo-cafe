import InventoryItem from '../models/InventoryItem.js';

export async function listInventory(req, res, next) {
  try {
    const items = await InventoryItem.find({ businessId: req.businessId })
      .populate('supplierId', 'name')
      .sort({ name: 1 });
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

export async function createInventoryItem(req, res, next) {
  try {
    const item = await InventoryItem.create({
      ...req.body,
      businessId: req.businessId,
    });
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

export async function adjustInventoryStock(req, res, next) {
  try {
    const { type, quantity, note } = req.body;
    const qty = Number(quantity);
    if (!qty || qty === 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be non-zero' });
    }

    const delta = ['out', 'wastage'].includes(type) ? -Math.abs(qty) : type === 'in' ? Math.abs(qty) : qty;

    const item = await InventoryItem.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      {
        $inc: { currentStock: delta },
        $push: {
          logs: {
            type,
            quantity: delta,
            note,
            staffId: req.user?._id,
          },
        },
      },
      { new: true }
    );

    if (!item) return res.status(404).json({ success: false, message: 'Inventory item not found' });
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

export async function deleteInventoryItem(req, res, next) {
  try {
    const deleted = await InventoryItem.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Inventory item not found' });
    res.json({ success: true, message: 'Inventory item deleted' });
  } catch (err) {
    next(err);
  }
}
