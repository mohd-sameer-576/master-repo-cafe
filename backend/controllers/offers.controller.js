import Offer from '../models/Offer.js';

export async function listOffers(req, res, next) {
  try {
    const offers = await Offer.find({ businessId: req.businessId }).sort({ createdAt: -1 });
    res.json({ success: true, offers });
  } catch (err) {
    next(err);
  }
}

export async function createOffer(req, res, next) {
  try {
    const offer = await Offer.create({ ...req.body, businessId: req.businessId });
    res.status(201).json({ success: true, offer });
  } catch (err) {
    next(err);
  }
}

export async function updateOffer(req, res, next) {
  try {
    const offer = await Offer.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });
    res.json({ success: true, offer });
  } catch (err) {
    next(err);
  }
}

export async function deleteOffer(req, res, next) {
  try {
    const deleted = await Offer.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Offer not found' });
    res.json({ success: true, message: 'Offer deleted' });
  } catch (err) {
    next(err);
  }
}

export async function validateOfferCode(req, res, next) {
  try {
    const { code, subtotal = 0 } = req.body;
    const now = new Date();
    const offer = await Offer.findOne({
      businessId: req.businessId,
      code: String(code || '').toUpperCase(),
      isActive: true,
      startDate: { $lte: now },
      $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
    });

    if (!offer) {
      return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
    }
    if (subtotal < (offer.minPurchaseAmount || 0)) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase of ${offer.minPurchaseAmount} required`,
      });
    }

    let discountAmount = offer.type === 'percentage' ? (subtotal * offer.value) / 100 : offer.value;
    if (offer.maxDiscountAmount > 0) {
      discountAmount = Math.min(discountAmount, offer.maxDiscountAmount);
    }

    res.json({ success: true, offer, discountAmount: Number(discountAmount.toFixed(2)) });
  } catch (err) {
    next(err);
  }
}
