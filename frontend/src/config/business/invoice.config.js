import { businessConfig } from './business.config';

/**
 * INVOICE & RECEIPT CONFIGURATION
 */
export const invoiceConfig = {
  invoiceTitle: 'TAX INVOICE',
  businessName: businessConfig.businessName,
  logoUrl: businessConfig.logoUrl,
  address: businessConfig.address,
  phone: businessConfig.phone,
  email: businessConfig.email,
  gstin: businessConfig.gstin,
  showGstin: true,
  defaultTaxRate: 5, // 5% GST default
  taxLabel: 'GST',
  invoicePrefix: 'INV',
  invoiceStartingNumber: 1001,
  receiptPaperWidth: '80mm', // '58mm' | '80mm' | 'A4'
  showLogoOnReceipt: true,
  footerMessage: 'Thank you for dining with us! Visit again.',
  termsAndConditions: [
    'Goods once sold will not be taken back.',
    'All disputes subject to local jurisdiction.',
  ],
};

export default invoiceConfig;
