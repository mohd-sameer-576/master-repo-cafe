import { env } from './env.js';

export const ALL_MODULES = [
  'dashboard',
  'pos',
  'billing',
  'orders',
  'qrOrdering',
  'tables',
  'kitchenDisplay',
  'products',
  'inventory',
  'customers',
  'staff',
  'suppliers',
  'expenses',
  'reports',
  'offers',
  'onlineOrdering',
  'multiBranch',
];

export function isBackendModuleEnabled(moduleKey) {
  if (!moduleKey) return true;
  return !env.disabledModules.includes(moduleKey);
}

export function getEnabledModulesMap() {
  const map = {};
  for (const mod of ALL_MODULES) {
    map[mod] = isBackendModuleEnabled(mod);
  }
  return map;
}
