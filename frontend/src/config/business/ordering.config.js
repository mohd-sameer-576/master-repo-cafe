/**
 * ORDERING & CHECKOUT CONFIGURATION
 */

export const orderingConfig = {
  enableQrOrdering: true,
  enableTakeaway: true,
  enableDelivery: true,
  enableTableOrdering: true,
  enableOnlinePayments: true,
  enableCashPayments: true,
  enableUpiPayments: true,
  enableCardPayments: true,
  requireCustomerNameForQr: false,
  requireCustomerPhoneForQr: false,
  requireCustomerForDelivery: true,
  autoAcceptQrOrders: false,
  defaultOrderType: 'dine-in',
};

export default orderingConfig;
