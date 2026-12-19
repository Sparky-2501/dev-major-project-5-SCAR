<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/scar-lion-light.png">
  <img src="public/brand/scar-lion-dark.png" alt="Scar logo" width="110" />
</picture>

# SCAR

**Men deserve fine things too.**

A premium men's fashion store with a cinematic home page, live stock control and passwordless login.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-optional-47a248?logo=mongodb&logoColor=white)

</div>

---

## What is Scar?

Scar sells men's **upperwear** (T-shirts, shirts, kurtas), **lowerwear** (trackpants, joggers, chinos, jeans) and **accessories** (watches, necklaces, bracelets, wallets, belts). It is built to feel like a quiet luxury boutique, not a crowded marketplace.

Read more: [Deploy guide](docs/DEPLOY.md) · [About the project](docs/ABOUT.md) · [High-level design](docs/HLD.md) · [Low-level design](docs/LLD.md)

## Features

- Cinematic home page: hero slideshow/video, pinned scroll story, new arrivals rail
- Light / Dark / System theme
- Shop with category + type + size + price filters and **typo-tolerant search** (`chnios` finds chinos)
- Product page with size and live stock rules
- Cart saved in the browser, checked against the server before ordering
- Login with **email OTP** or **Google** (no passwords)
- Checkout, order confirmation page, and "My account" with order history
- Admin panel (`/admin`): add, edit and delete products, upload photos, set stock per size, manage order status
- Safe stock: two buyers can never take the last piece

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling / motion | Tailwind v4, Framer Motion, GSAP ScrollTrigger, Lenis |
| Database | MongoDB (or local JSON files in dev) |
| Sessions / OTP | Redis via Upstash (or in-memory in dev) |
| Email | Resend |
| Login | Email OTP + Google OAuth (PKCE) |
| Images | Cloudinary (or local disk in dev) |
| Validation | Zod |

## Quick start

```bash
git clone <your-repo-url>
cd scar-store
npm install
cp .env.example .env.local     # then edit values
npm run dev                    # http://localhost:3000
```

With an empty `.env.local` everything still works locally: data goes to `data/*.json`, uploads to `data/uploads`, and login codes are shown on screen.

Useful pages: `/` home · `/shop` · `/login` · `/account` · `/admin`

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | development server |
| `npm run build` | production build |
| `npm start` | run the production build |
| `npm run lint` | lint |

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `ADMIN_PASSWORD` | yes | password for `/admin` |
| `SESSION_SECRET` | yes | signs admin cookie and hashes OTPs (long random string) |
| `MONGODB_URI`, `MONGODB_DB` | production | database (empty = local JSON files) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | production | product photos (empty = local disk) |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | production | OTP + login sessions (empty = in-memory) |
| `RESEND_API_KEY`, `MAIL_FROM` | production | sends OTP emails |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | optional | Google login button |
| `APP_URL` | production | public site URL, e.g. `https://scar.example.com` |
| `AUTH_DEV_OTP` | no | `true` shows the OTP on screen even in production (testing only) |

Never commit `.env.local`. It is git-ignored.

### Setting up the services

1. **MongoDB Atlas**: create a free cluster, add a database user, allow your IP, copy the connection string.
2. **Cloudinary**: dashboard shows cloud name, API key and secret.
3. **Upstash Redis**: create a database, copy the REST URL and token.
4. **Resend**: create an API key. Until you verify a domain, mail only reaches your own Resend email.
5. **Google**: Cloud Console, APIs & Services, Credentials, OAuth client (Web). Redirect URI: `<APP_URL>/api/auth/google/callback`.

## Project structure

```
scar-store/
├─ docs/                  ABOUT, HLD, LLD
├─ public/                logo, placeholder media
├─ src/
│  ├─ app/
│  │  ├─ (site)/          pages with header + footer (home, shop, product, cart, checkout, order, login, account)
│  │  ├─ admin/           admin panel
│  │  └─ api/             route handlers (the backend)
│  ├─ components/         UI by area (home, shop, cart, checkout, auth, admin, layout, ui)
│  └─ lib/
│     ├─ store/           database layer (Mongo + JSON file, one interface)
│     ├─ auth.ts, kv.ts, mailer.ts, google.ts   login system
│     ├─ orders.ts, pricing.ts                  order logic
│     ├─ search.ts, shop-query.ts               search and filters
│     └─ media.ts         every image/video on the site
└─ data/                  local dev data (git-ignored)
```

## Changing images and videos

Everything lives in `src/lib/media.ts`. Put files in `public/media/` and point the entries there. To use a hero video, set `media.heroVideo.src`.

## Security notes

- Prices are always recalculated on the server; the browser price is ignored.
- Stock is reserved atomically per item, with rollback if any line fails.
- OTP is stored hashed, expires in 10 min, 5 wrong tries lock it, and each code works once.
- Login sessions are random ids stored server-side, so logout really ends them.
- POST routes check the request `Origin`; the `next` redirect is validated against open-redirect tricks.
- Uploads are checked by file signature, not by file name.
- Change `ADMIN_PASSWORD` and `SESSION_SECRET` before deploying.

## Deploy

Full step-by-step: [docs/DEPLOY.md](docs/DEPLOY.md). Works on Vercel or any Node host; a live site needs MongoDB, Redis, Cloudinary and Resend (the app stops with a clear message if they are missing).

## Roadmap

- [ ] Real payment gateway (checkout currently uses a mock "Test payment")
- [ ] Order logging to Google Sheets
- [ ] Order confirmation emails
- [ ] Elasticsearch for search at scale
- [ ] Admin login via OTP / allowlist

## Author

Built by **Prathamesh**.
