import nodemailer from 'nodemailer';

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT) || 587;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASSWORD;
const smtpFrom = process.env.SMTP_FROM || smtpUser || 'noreply@pos.local';

export const isSmtpConfigured = Boolean(smtpHost && smtpUser && smtpPass);
export const isResendConfigured = Boolean(process.env.RESEND_API_KEY);
export const isSendGridConfigured = Boolean(process.env.SENDGRID_API_KEY);

let transporter = null;
if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });
}

export async function sendEmail({ to, subject, html, text }) {
  if (transporter) {
    return transporter.sendMail({
      from: smtpFrom,
      to,
      subject,
      html,
      text,
    });
  }

  // Optional integration: if not configured, do not fail core workflows
  return {
    sent: false,
    reason: 'No email provider configured (SMTP/Resend/SendGrid).',
  };
}
