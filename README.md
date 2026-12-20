# Master Restaurant & Cafe POS and Management System

A modular, themeable, security-hardened **Master Template Repository** for deploying customized Restaurant & Cafe POS and Management Systems for multiple clients.

## Key Capabilities

- **Centralized Theme Architecture** (`frontend/src/config/theme/`): Switch between `defaultLight`, `dark`, `minimal`, or `premium` themes—or customize colors, typography, spacing, borders, shadows, and component styles—without editing individual React components.
- **Centralized Business Configuration** (`frontend/src/config/business/`): Configure business name, logo, GSTIN, currency, tax defaults, invoice footer, ordering rules, navigation, and module feature flags (`features.config.js`).
- **Full POS & Restaurant Suite**:
  - Live Dashboard with Recharts analytics
  - Touchscreen-friendly POS Terminal with variations, add-ons, coupons, held orders, PDF invoices, and offline order queue
  - Real-time Order Management & Kitchen Display System (KDS) via Socket.IO
  - Table Management with secure per-table QR Self-Ordering
  - Menu & Product Management with recipe-based inventory deductions
  - Inventory, Customers (CRM), Staff & RBAC, Suppliers, Expenses, Offers, Reports (with Excel export), and Settings
- **Independent External Integrations** (`backend/config/integrations/`): Optional MongoDB, Cloudinary, Razorpay/Cashfree/Stripe, SMTP/Resend/SendGrid, WhatsApp/SMS, and thermal printing.

## Quick Start

See [documentation/INSTALLATION.md](documentation/INSTALLATION.md) to run locally, or [documentation/CLIENT_SETUP.md](documentation/CLIENT_SETUP.md) to clone and customize for a new client.
