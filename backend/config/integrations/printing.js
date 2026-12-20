export const printingConfig = {
  supportedFormats: ['58mm', '80mm', 'A4', 'KDS'],
  browserPrintEnabled: true,
  thermalPrinterConfigured: false,
};

export function formatThermalReceiptText(order, businessInfo = {}) {
  const lines = [
    (businessInfo.businessName || 'POS RECEIPT').toUpperCase(),
    businessInfo.address || '',
    businessInfo.phone ? `Tel: ${businessInfo.phone}` : '',
    businessInfo.gstin ? `GSTIN: ${businessInfo.gstin}` : '',
    '--------------------------------',
    `Order: ${order.orderNumber}`,
    `Date: ${new Date(order.createdAt || Date.now()).toLocaleString()}`,
    `Type: ${order.orderType}`,
    '--------------------------------',
    ...(order.items || []).map(
      (item) => `${item.quantity}x ${item.name}  ${Number(item.totalPrice).toFixed(2)}`
    ),
    '--------------------------------',
    `Subtotal: ${Number(order.subtotal || 0).toFixed(2)}`,
    `Tax:      ${Number(order.taxAmount || 0).toFixed(2)}`,
    `Discount: ${Number(order.discountAmount || 0).toFixed(2)}`,
    `TOTAL:    ${Number(order.grandTotal || 0).toFixed(2)}`,
    '--------------------------------',
    'Thank you for your visit!',
  ].filter(Boolean);

  return lines.join('\n');
}
