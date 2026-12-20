# Security Architecture

- **Authentication**: Short-lived JWT access tokens (15m) and rotating refresh tokens (7d) stored in `HttpOnly`, `SameSite`, and `Secure` (in production) cookies. Refresh token reuse revokes active sessions for that user.
- **Password Hashing**: `bcryptjs` with cost factor 12.
- **CSRF Protection**: Double-submit `csrfToken` cookie validated against `X-CSRF-Token` header on state-changing requests (`backend/middleware/csrfProtection.js`).
- **CORS**: Explicit origin allowlist (`CLIENT_URL`, `FRONTEND_URL`) with `credentials: true`. No wildcard origins.
- **Middleware Stack**:
  - `securityHeaders.js` (Helmet CSP & security headers)
  - `rateLimiter.js` (Global + strict auth login/reset rate limiting)
  - `authenticate.js` (JWT verification & active user check)
  - `authorize.js` & `checkPermission.js` (Role-Based Access Control & customizable per-role permissions)
  - `checkModuleEnabled.js` (Backend enforcement of disabled modules)
  - `validateRequest.js` (Zod schema validation)
  - `uploadValidator.js` (MIME type + 5MB size limit)
  - `errorHandler.js` (Sanitized production errors without stack traces)
- **Data Isolation**: Every query and mutation is scoped by `req.businessId` derived from the authenticated user record, never from client-supplied body parameters.
- **Audit Logging**: Login, logout, product creation, order status changes, refunds, and staff changes are recorded in `AuditLog`.
