import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import RolePermission from '../models/RolePermission.js';
import { DEFAULT_ROLE_PERMISSIONS } from '../middleware/checkPermission.js';
import { recordAuditLog } from '../utils/audit.js';

export async function listStaff(req, res, next) {
  try {
    const staff = await User.find({ businessId: req.businessId })
      .select('-passwordHash')
      .sort({ createdAt: -1 });
    res.json({ success: true, staff });
  } catch (err) {
    next(err);
  }
}

export async function createStaff(req, res, next) {
  try {
    const { name, email, phone, password, role } = req.body;
    const passwordHash = await bcrypt.hash(password || 'Staff@12345', 12);
    const member = await User.create({
      businessId: req.businessId,
      name,
      email,
      phone,
      passwordHash,
      role: role || 'cashier',
    });

    const safe = member.toObject();
    delete safe.passwordHash;

    await recordAuditLog({
      businessId: req.businessId,
      user: req.user,
      action: 'STAFF_CREATE',
      resource: 'User',
      resourceId: member._id,
      details: { email, role },
      ipAddress: req.ip,
    });

    res.status(201).json({ success: true, staff: safe });
  } catch (err) {
    next(err);
  }
}

export async function updateStaff(req, res, next) {
  try {
    const { name, phone, role, isActive, shiftStatus } = req.body;
    const member = await User.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { name, phone, role, isActive, shiftStatus },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    if (!member) return res.status(404).json({ success: false, message: 'Staff member not found' });
    res.json({ success: true, staff: member });
  } catch (err) {
    next(err);
  }
}

export async function deleteStaff(req, res, next) {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }
    const deleted = await User.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!deleted) return res.status(404).json({ success: false, message: 'Staff member not found' });
    res.json({ success: true, message: 'Staff member removed' });
  } catch (err) {
    next(err);
  }
}

export async function getRolePermissions(req, res, next) {
  try {
    const custom = await RolePermission.find({ businessId: req.businessId }).lean();
    const map = { ...DEFAULT_ROLE_PERMISSIONS };
    for (const c of custom) {
      map[c.role] = c.permissions;
    }
    res.json({ success: true, permissions: map });
  } catch (err) {
    next(err);
  }
}

export async function updateRolePermissions(req, res, next) {
  try {
    const { role, permissions } = req.body;
    const updated = await RolePermission.findOneAndUpdate(
      { businessId: req.businessId, role },
      { permissions },
      { upsert: true, new: true }
    );
    res.json({ success: true, rolePermission: updated });
  } catch (err) {
    next(err);
  }
}
