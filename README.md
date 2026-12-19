<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/scar-lion-light.png">
  <img src="public/brand/scar-lion-dark.png" alt="Scar logo" width="110" />
</picture>

# SCAR

**Men deserve fine things too.**

A premium men's fashion store: cinematic design, live stock control and passwordless login.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47a248?logo=mongodb&logoColor=white)

</div>

## About

Scar is a full-stack e-commerce site for men's **upperwear**, **lowerwear** and **accessories**. Instead of a crowded marketplace, it feels like a quiet luxury boutique: few products, big photos, calm motion. It started as a multi-warehouse inventory project and was rebuilt as a real customer-facing store.

| Section | Products |
|---|---|
| Upperwear | T-shirts, Shirts, Kurtas |
| Lowerwear | Trackpants, Joggers, Chinos, Jeans |
| Accessories | Watches, Necklaces, Bracelets, Wallets, Belts |

## Features

**Shopping**
- Cinematic home page with a hero slideshow or video and a pinned scroll story
- Shop with category, type, size and price filters
- Typo-tolerant search: typing `chnios` still finds chinos
- Product page with sizes and live stock
- Cart that is checked against the server before ordering
- Checkout and an order confirmation page

**Accounts**
- Passwordless login by **email OTP** or **Google**
- Account page with profile and order history

**Admin panel** (`/admin`)
- Add, edit and delete products with photo upload
- Stock per size, Draft or Live switch
- View orders and update their status; cancelling returns the stock

**Quality**
- Light, dark and system theme
- Fully responsive, with reduced-motion support
- Safe stock: two buyers can never take the last piece
- Prices are always calculated on the server

## Tech stack

| Area | Tools |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS 4, Framer Motion, GSAP, Lenis |
| Data | MongoDB, Redis (Upstash) |
| Services | Cloudinary (images), Resend (email), Google OAuth |
| Validation | Zod |

## Run locally

```bash
git clone <your-repo-url>
cd scar-store
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. With an empty `.env.local` it still works: data is stored in local files and the login code appears on screen.

Admin is at `/admin`; set `ADMIN_PASSWORD` and `SESSION_SECRET` in `.env.local`.

## Documentation

| Doc | What it covers |
|---|---|
| [About](docs/ABOUT.md) | idea, users, design principles, status |
| [High-level design](docs/HLD.md) | architecture, data stores, main flows, security |
| [Low-level design](docs/LLD.md) | data models, algorithms, full API reference |
| [Deploy guide](docs/DEPLOY.md) | keys, environment variables, Vercel setup |

## Roadmap

- [ ] Real payment gateway (checkout uses a mock "Test payment" for now)
- [ ] Order logging to Google Sheets
- [ ] Order confirmation emails
- [ ] Elasticsearch for search at scale

## Author

Built by **Prathamesh**.