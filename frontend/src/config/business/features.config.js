/**
 * MODULE FEATURE FLAGS
 * Set any module to `false` to remove it from navigation and block its routes.
 * Note: For full security, also add disabled module keys to DISABLED_MODULES in backend/.env.
 */

export const featuresConfig = {
  dashboard: true,
  pos: true,
  billing: true,
  orders: true,
  qrOrdering: true,
  tables: true,
  kitchenDisplay: true,
  products: true,
  inventory: true,
  customers: false,
  staff: true,
  suppliers: true,
  expenses: true,
  reports: true,
  offers: true,
  onlineOrdering: false,
  multiBranch: false,
};

export function isModuleEnabled(moduleKey) {
  if (!moduleKey) return true;
  return featuresConfig[moduleKey] !== false;
}

export default featuresConfig;
