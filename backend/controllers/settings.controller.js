import BusinessSettings from '../models/BusinessSettings.js';
import AuditLog from '../models/AuditLog.js';
import { getIntegrationRegistryStatus } from '../config/integrations/registry.js';

export async function getSettings(req, res, next) {
  try {
    const settings = await BusinessSettings.findOneAndUpdate(
      { businessId: req.businessId },
      { $setOnInsert: { businessId: req.businessId } },
      { upsert: true, new: true }
    );
    res.json({
      success: true,
      settings,
      integrations: getIntegrationRegistryStatus(),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const settings = await BusinessSettings.findOneAndUpdate(
      { businessId: req.businessId },
      req.body,
      { upsert: true, new: true, runValidators: true }
    );
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    const logs = await AuditLog.find({ businessId: req.businessId })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, logs });
  } catch (err) {
    next(err);
  }
}
