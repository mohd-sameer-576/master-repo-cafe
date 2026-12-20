/**
 * SIDEBAR NAVIGATION CONFIGURATION
 * Automatically filtered by `features.config.js` and user role permissions.
 */

export const navigationConfig = [
  {
    group: 'Core Operations',
    items: [
      { key: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', module: 'dashboard', roles: ['owner', 'admin', 'manager', 'cashier'] },
      { key: 'pos', label: 'POS Terminal', path: '/pos', icon: 'MonitorSmartphone', module: 'pos', roles: ['owner', 'admin', 'manager', 'cashier'] },
      { key: 'orders', label: 'Orders', path: '/orders', icon: 'ClipboardList', module: 'orders', roles: ['owner', 'admin', 'manager', 'cashier', 'kitchen'] },
      { key: 'kitchenDisplay', label: 'Kitchen Display', path: '/kds', icon: 'ChefHat', module: 'kitchenDisplay', roles: ['owner', 'admin', 'manager', 'kitchen'] },
      { key: 'tables', label: 'Tables & QR', path: '/tables', icon: 'Grid2x2', module: 'tables', roles: ['owner', 'admin', 'manager', 'cashier'] },
    ],
  },
  {
    group: 'Catalog & Stock',
    items: [
      { key: 'products', label: 'Menu & Products', path: '/products', icon: 'UtensilsCrossed', module: 'products', roles: ['owner', 'admin', 'manager'] },
      { key: 'inventory', label: 'Inventory', path: '/inventory', icon: 'Boxes', module: 'inventory', roles: ['owner', 'admin', 'manager'] },
      { key: 'suppliers', label: 'Suppliers', path: '/suppliers', icon: 'Truck', module: 'suppliers', roles: ['owner', 'admin', 'manager'] },
      { key: 'offers', label: 'Offers & Coupons', path: '/offers', icon: 'Tag', module: 'offers', roles: ['owner', 'admin', 'manager'] },
    ],
  },
  {
    group: 'People & Finance',
    items: [
      { key: 'customers', label: 'Customers', path: '/customers', icon: 'Users', module: 'customers', roles: ['owner', 'admin', 'manager', 'cashier'] },
      { key: 'staff', label: 'Staff & Roles', path: '/staff', icon: 'UserCog', module: 'staff', roles: ['owner', 'admin'] },
      { key: 'expenses', label: 'Expenses', path: '/expenses', icon: 'Wallet', module: 'expenses', roles: ['owner', 'admin', 'manager'] },
      { key: 'reports', label: 'Reports', path: '/reports', icon: 'BarChart3', module: 'reports', roles: ['owner', 'admin', 'manager'] },
    ],
  },
  {
    group: 'System',
    items: [
      { key: 'settings', label: 'Settings', path: '/settings', icon: 'Settings', module: null, roles: ['owner', 'admin'] },
    ],
  },
];

export default navigationConfig;
