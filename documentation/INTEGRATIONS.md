# External Integrations Guide

All external integrations are located in `backend/config/integrations/` and are **completely optional**. If credentials are not configured in `backend/.env`, the core POS continues operating without errors.

- **MongoDB (`database.js`)**: Required for persistence (`MONGO_URI`).
- **Cloudinary (`cloudinary.js`)**: Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` to enable product image uploads.
- **Payment Gateways (`payments.js`)**: Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (or `CASHFREE_*` / `STRIPE_*`) for online payment order creation and server-side HMAC signature verification.
- **Email (`email.js`)**: Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` for password reset and notification emails.
- **Messaging (`messaging.js`)**: Set `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` (or `SMS_API_KEY`) for WhatsApp/SMS notifications.
- **Printing (`printing.js`)**: Supports browser PDF invoices (`58mm`, `80mm`, `A4`) and thermal text formatting.

Check live integration status anytime via `GET /api/health` or in the **Settings** page.
