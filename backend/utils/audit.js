import AuditLog from '../models/AuditLog.js';

export async function recordAuditLog({
  businessId = 'default-business',
  user,
  action,
  resource,
  resourceId,
  details,
  ipAddress,
}) {
  try {
    await AuditLog.create({
      businessId,
      userId: user?._id,
      userName: user?.name || 'System',
      action,
      resource,
      resourceId: resourceId ? String(resourceId) : undefined,
      details,
      ipAddress,
    });
  } catch (err) {
    // Audit logging should never crash the primary business request
    console.error('[AUDIT] Failed to write audit log:', err.message);
  }
}
