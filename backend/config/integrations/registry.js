import { getDatabaseHealth } from '../database.js';
import { isCloudinaryConfigured } from './cloudinary.js';
import { paymentProviders } from './payments.js';
import { isSmtpConfigured, isResendConfigured, isSendGridConfigured } from './email.js';
import { isWhatsAppConfigured, isSmsConfigured } from './messaging.js';
import { printingConfig } from './printing.js';

/**
 * Centralized Integration Registry
 * Reports which optional external services are configured without exposing secrets.
 */
export function getIntegrationRegistryStatus() {
  return {
    database: getDatabaseHealth(),
    storage: {
      cloudinary: { configured: isCloudinaryConfigured },
    },
    payments: {
      razorpay: { configured: paymentProviders.razorpay.configured },
      cashfree: { configured: paymentProviders.cashfree.configured },
      stripe: { configured: paymentProviders.stripe.configured },
    },
    email: {
      smtp: { configured: isSmtpConfigured },
      resend: { configured: isResendConfigured },
      sendgrid: { configured: isSendGridConfigured },
    },
    messaging: {
      whatsapp: { configured: isWhatsAppConfigured },
      sms: { configured: isSmsConfigured },
    },
    printing: printingConfig,
  };
}
