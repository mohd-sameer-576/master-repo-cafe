import crypto from 'crypto';
import Razorpay from 'razorpay';

const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
const razorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

const cashfreeAppId = process.env.CASHFREE_APP_ID;
const cashfreeSecretKey = process.env.CASHFREE_SECRET_KEY;

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export const paymentProviders = {
  razorpay: {
    configured: Boolean(razorpayKeyId && razorpayKeySecret),
    keyId: razorpayKeyId || null,
  },
  cashfree: {
    configured: Boolean(cashfreeAppId && cashfreeSecretKey),
  },
  stripe: {
    configured: Boolean(stripeSecretKey),
  },
};

let razorpayInstance = null;
if (paymentProviders.razorpay.configured) {
  razorpayInstance = new Razorpay({
    key_id: razorpayKeyId,
    key_secret: razorpayKeySecret,
  });
}

export async function createPaymentOrder({ provider = 'razorpay', amount, currency = 'INR', receipt }) {
  if (provider === 'razorpay') {
    if (!razorpayInstance) {
      throw new Error('Razorpay integration is not configured.');
    }
    return razorpayInstance.orders.create({
      amount: Math.round(Number(amount) * 100),
      currency,
      receipt,
    });
  }
  throw new Error(`Payment provider "${provider}" is not configured or supported yet.`);
}

export function verifyRazorpaySignature({ orderId, paymentId, signature }) {
  if (!razorpayKeySecret) {
    throw new Error('Razorpay secret is not configured.');
  }
  const body = `${orderId}|${paymentId}`;
  const expected = crypto
    .createHmac('sha256', razorpayKeySecret)
    .update(body)
    .digest('hex');
  return expected === signature;
}

export function verifyRazorpayWebhook(rawBody, signature) {
  if (!razorpayWebhookSecret) return false;
  const expected = crypto
    .createHmac('sha256', razorpayWebhookSecret)
    .update(rawBody)
    .digest('hex');
  return expected === signature;
}
