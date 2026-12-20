import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { invoiceConfig } from '@/config/business/invoice.config';
import { formatCurrency } from '@/config/business/localization.config';

export function downloadOrderInvoicePdf(order) {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text(invoiceConfig.businessName, 14, 18);
  doc.setFontSize(9);
  if (invoiceConfig.address) doc.text(invoiceConfig.address, 14, 24);
  if (invoiceConfig.phone) doc.text(`Tel: ${invoiceConfig.phone}`, 14, 29);
  if (invoiceConfig.showGstin && invoiceConfig.gstin) {
    doc.text(`GSTIN: ${invoiceConfig.gstin}`, 14, 34);
  }

  doc.setFontSize(12);
  doc.text(invoiceConfig.invoiceTitle, 150, 18);
  doc.setFontSize(9);
  doc.text(`Invoice: ${order.invoiceNumber || order.orderNumber}`, 150, 24);
  doc.text(`Order: ${order.orderNumber}`, 150, 29);
  doc.text(`Date: ${new Date(order.createdAt || Date.now()).toLocaleString()}`, 150, 34);

  autoTable(doc, {
    startY: 44,
    head: [['Item', 'Qty', 'Unit Price', 'Tax', 'Total']],
    body: (order.items || []).map((item) => [
      item.name,
      item.quantity,
      formatCurrency(item.unitPrice),
      formatCurrency(item.taxAmount),
      formatCurrency(item.totalPrice),
    ]),
  });

  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.text(`Subtotal: ${formatCurrency(order.subtotal)}`, 140, finalY);
  doc.text(`Tax: ${formatCurrency(order.taxAmount)}`, 140, finalY + 6);
  doc.text(`Discount: -${formatCurrency(order.discountAmount)}`, 140, finalY + 12);
  doc.setFontSize(12);
  doc.text(`Grand Total: ${formatCurrency(order.grandTotal)}`, 140, finalY + 20);

  doc.setFontSize(9);
  doc.text(invoiceConfig.footerMessage, 14, finalY + 34);

  doc.save(`${order.invoiceNumber || order.orderNumber}.pdf`);
}
