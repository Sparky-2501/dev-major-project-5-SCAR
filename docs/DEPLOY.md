# Deploy guide (Vercel + free services)

Total time: about 30 minutes. Keep one notepad open and paste each key as you get it.

## 0. Generate two secrets
Run twice and keep the outputs:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
First = `SESSION_SECRET`. Choose a strong `ADMIN_PASSWORD` yourself (not the one used in development).

## 1. MongoDB Atlas (database)
1. cloud.mongodb.com, create a free M0 cluster.
2. Database Access: add user + password (letters and digits only avoids encoding problems).
3. Network Access: add `0.0.0.0/0` (Vercel has no fixed IP).
4. Connect, Drivers, copy the string. Replace `<password>`. Put it in `MONGODB_URI`. Set `MONGODB_DB=scar`.

## 2. Cloudinary (photos)
Dashboard shows Cloud name, API Key, API Secret. These are `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

## 3. Upstash Redis (OTP + sessions)
Create a database (region near you), open the REST API section, copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## 4. Resend (email codes)
1. resend.com, API Keys, create key = `RESEND_API_KEY`.
2. `MAIL_FROM="Scar <onboarding@resend.dev>"` works at first, but only delivers to your own Resend email.
3. To email every customer: Domains, add your domain, add the DNS records, then set `MAIL_FROM="Scar <orders@yourdomain.com>"`.

## 5. Vercel (hosting)
1. Push the repo to GitHub, then vercel.com, Add New Project, import it.
2. Framework is detected as Next.js. Add every variable in the table below.
3. Deploy. You get `https://<name>.vercel.app`.
4. Set `APP_URL` to that exact address (no trailing slash) and redeploy.

## 6. Google login (needs the live URL)
1. console.cloud.google.com, new project, APIs and Services, OAuth consent screen (External), add your email as a test user, or publish the app.
2. Credentials, Create OAuth client ID, Web application.
3. Authorized redirect URI: `https://<your-domain>/api/auth/google/callback` (also add `http://localhost:3000/api/auth/google/callback` for local testing).
4. Copy `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` into Vercel, redeploy.

## Variables for Vercel
| Name | Value |
|---|---|
| ADMIN_PASSWORD | your strong password |
| SESSION_SECRET | generated in step 0 |
| MONGODB_URI, MONGODB_DB | step 1 |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | step 2 |
| UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN | step 3 |
| RESEND_API_KEY, MAIL_FROM | step 4 |
| APP_URL | your live URL |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | step 6 (optional) |

## 7. After deploy checklist
- [ ] Open `/admin`, log in, add one real product with photos and stock, set Live.
- [ ] Home shows it, shop and search find it.
- [ ] Log in with email code (check inbox/spam), then place a test order.
- [ ] Order appears in admin; change status to packed.
- [ ] Google login works (if set up).
- [ ] Delete the test order's effect: set stock back in admin if needed.

## Troubleshooting
| Message | Fix |
|---|---|
| `MONGODB_URI is not set` | add it in Vercel, redeploy |
| `SESSION_SECRET is not set` | add it in Vercel, redeploy |
| Cloudinary is not set up | add the three CLOUDINARY variables |
| Mongo timeout | Atlas Network Access must allow `0.0.0.0/0` |
| Code email never arrives | check spam; with `onboarding@resend.dev` only your own email receives mail |
| Google: redirect_uri_mismatch | the URI in Google must match `APP_URL` exactly |
| Logged out on every request | Upstash variables missing or wrong |
