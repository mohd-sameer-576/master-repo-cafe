# New Client Setup Checklist

Follow these steps to spin up an independent deployment for a new restaurant or cafe client:

1. **Clone Master Repository**:
   ```bash
   git clone <master-repo-url> client-cafe-pos
   cd client-cafe-pos
   ```
2. **Create Client Remote Repository**: Point `origin` to the client's dedicated repository.
3. **Update Business Config**: Edit `frontend/src/config/business/business.config.js`, `invoice.config.js`, and `localization.config.js`.
4. **Update Branding**: Replace `frontend/public/logo-placeholder.svg` with the client's logo and update `logoUrl`.
5. **Configure Theme**: Update `frontend/src/config/theme/theme.config.js` (`defaultTheme`) and `colors.js` to match the client's brand palette.
6. **Toggle Modules**: Enable/disable modules in `frontend/src/config/business/features.config.js` and `backend/.env` (`DISABLED_MODULES`).
7. **Provision Independent MongoDB Database**: Create a new MongoDB Atlas database/cluster exclusively for this client.
8. **Configure Environment Variables**: Set `backend/.env` and `frontend/.env` with client-specific `MONGO_URI`, unique `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`, `CLIENT_URL`, and optional integration keys.
9. **Seed Owner Account**: Run `SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... npm run seed` inside `backend/`.
10. **Verify Build & Tests**: Run `npm test` in `backend/` and `npm run build` in `frontend/`.
11. **Deploy**: Deploy frontend and backend independently (see [DEPLOYMENT.md](DEPLOYMENT.md)).
