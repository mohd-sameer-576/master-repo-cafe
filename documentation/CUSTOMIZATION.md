# Customization Guide

All client branding, styling, and module toggles are centralized so you do not need to modify core React components.

## 1. Business Name, Logo & Contact Details

Edit `frontend/src/config/business/business.config.js`:
- `businessName`, `shortName`, `businessType`
- `logoUrl` (place client logo in `frontend/public/` and update path)
- `address`, `phone`, `email`, `gstin`, `websiteUrl`

## 2. Colors, Fonts, Borders, Shadows & Themes

Edit files inside `frontend/src/config/theme/`:
- `colors.js`: Primary, secondary, accent, sidebar, header, card, table, chart, and status colors.
- `typography.js`: Font families, sizes, weights, line heights.
- `spacing.js`: Page padding, card padding, sidebar width, header height.
- `borders.js`: Card, button, input, and modal border radii.
- `shadows.js`: Card, dropdown, modal, and button shadows.
- `components.js`: Shared Tailwind + CSS-variable classes for buttons, inputs, cards, tables, modals, badges, and sidebar items.
- `themes.js` & `theme.config.js`: Set `defaultTheme` to `'defaultLight'`, `'dark'`, `'minimal'`, or `'premium'`.

## 3. Enable or Disable Modules

1. **Frontend**: Set any module to `false` in `frontend/src/config/business/features.config.js`. Disabled modules disappear from the sidebar (`navigation.config.js`) and are blocked by `ModuleGuard`.
2. **Backend**: Add disabled module keys to `DISABLED_MODULES` in `backend/.env` (e.g. `DISABLED_MODULES=inventory,suppliers`). The `checkModuleEnabled` middleware returns `403 Forbidden` for disabled module APIs.

## 4. Invoices, Taxes & Currency

- **Invoices**: Edit `frontend/src/config/business/invoice.config.js` (title, GSTIN visibility, default tax rate, prefix, paper width, footer message).
- **Currency & Locale**: Edit `frontend/src/config/business/localization.config.js` (`currency`, `currencySymbol`, `locale`, `timeZone`).
- **Ordering Rules**: Edit `frontend/src/config/business/ordering.config.js` (dine-in, takeaway, delivery, QR ordering, payment methods).
