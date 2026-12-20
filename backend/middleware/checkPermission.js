import RolePermission from '../models/RolePermission.js';

export const DEFAULT_ROLE_PERMISSIONS = {
  owner: ['*'],
  admin: ['*'],
  manager: [
    'dashboard:read', 'pos:read', 'pos:write', 'orders:read', 'orders:write',
    'kds:read', 'kds:write', 'tables:read', 'tables:write', 'products:read', 'products:write',
    'inventory:read', 'inventory:write', 'customers:read', 'customers:write',
    'suppliers:read', 'suppliers:write', 'expenses:read', 'expenses:write',
    'reports:read', 'offers:read', 'offers:write', 'staff:read', 'settings:read',
  ],
  cashier: [
    'dashboard:read', 'pos:read', 'pos:write', 'orders:read', 'orders:write',
    'tables:read', 'tables:write', 'products:read', 'customers:read', 'customers:write',
    'offers:read',
  ],
  kitchen: [
    'orders:read', 'kds:read', 'kds:write', 'products:read',
  ],
};

export function checkPermission(requiredPermission) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (req.user.role === 'owner' || req.user.role === 'admin') {
      return next();
    }

    try {
      const roleConfig = await RolePermission.findOne({
        businessId: req.user.businessId,
        role: req.user.role,
      }).lean();

      const permissions =
        roleConfig?.permissions ||
        req.user.customPermissions ||
        DEFAULT_ROLE_PERMISSIONS[req.user.role] ||
        [];

      if (permissions.includes('*') || permissions.includes(requiredPermission)) {
        return next();
      }

      return res.status(403).json({
        success: false,
        message: `Forbidden: missing permission "${requiredPermission}"`,
      });
    } catch (err) {
      next(err);
    }
  };
}

export default checkPermission;
