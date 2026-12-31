# Ogahq

## Run locally (Node 20.9+)
1. `npm install`
2. `npm run setup` (creates .env.local and generates the two secrets)
3. Add MONGODB_URI (Atlas > Connect > Drivers) and ADMIN_BOOTSTRAP_EMAIL to .env.local
4. `npm run dev`, then open http://localhost:3000/api/health and expect "connected"

## Deploy to Vercel
1. Push to a private GitHub repository and import it in Vercel.
2. Settings > Environment Variables: import your .env.local file (once, no typing).
   Alternative for the database: add MongoDB Atlas from the Vercel Marketplace, which sets MONGODB_URI for you.
3. Redeploy and check /api/health. If unavailable, check Atlas Network Access and the database user.

## Create the first admin (once)
1. Put MONGODB_URI, AUTH_SECRET, ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_SECRET in .env.local (use the same database as Vercel).
2. `npm run bootstrap`, then enter the secret and a new password.
3. Open /login. You will be sent to set up an authenticator app; save the recovery codes.

On Vercel, AUTH_SECRET must be set. For a custom domain also set APP_URL (e.g. https://example.com). Sign-in on preview deployments is not configured.

## Status
Run `npm test` (customer-only sign-up, password hashing, sign-in).
Not yet tested: real MongoDB, bootstrap command, authenticator and recovery-code flows.
Not yet built: email/WhatsApp, document uploads, articles, other user management, password reset, lint.
Listings, enquiries and leads are untested against a real database.
