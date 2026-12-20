/**
 * LOCALIZATION & FORMATTING CONFIGURATION
 */

export const localizationConfig = {
  currency: 'INR',
  currencySymbol: '₹',
  locale: 'en-IN',
  dateFormat: 'dd MMM yyyy',
  timeFormat: 'hh:mm a',
  language: 'en',
  timeZone: 'Asia/Kolkata',
  decimalPlaces: 2,
};

export function formatCurrency(amount = 0) {
  const num = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(localizationConfig.locale, {
      style: 'currency',
      currency: localizationConfig.currency,
      minimumFractionDigits: localizationConfig.decimalPlaces,
      maximumFractionDigits: localizationConfig.decimalPlaces,
    }).format(num);
  } catch {
    return `${localizationConfig.currencySymbol}${num.toFixed(localizationConfig.decimalPlaces)}`;
  }
}

export default localizationConfig;
