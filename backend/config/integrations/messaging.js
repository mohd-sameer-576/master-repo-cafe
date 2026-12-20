export const isWhatsAppConfigured = Boolean(
  process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
);

export const isSmsConfigured = Boolean(
  process.env.SMS_API_KEY && process.env.SMS_SENDER_ID
);

export async function sendWhatsAppMessage({ to, templateName, params = [] }) {
  if (!isWhatsAppConfigured) {
    return { sent: false, reason: 'WhatsApp Business API is not configured.' };
  }
  // Placeholder for live Meta Graph API call when credentials are supplied
  return { sent: false, reason: 'WhatsApp dispatch ready for configured credentials.', to, templateName, params };
}

export async function sendSmsMessage({ to, message }) {
  if (!isSmsConfigured) {
    return { sent: false, reason: 'SMS provider is not configured.' };
  }
  return { sent: false, reason: 'SMS dispatch ready for configured credentials.', to, message };
}
