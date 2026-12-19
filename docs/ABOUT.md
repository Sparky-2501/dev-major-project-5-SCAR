# About Scar

## The idea
Scar is a premium men's fashion store. Big marketplaces feel loud and crowded. Scar is the opposite: few products, big photos, calm design. The tagline says it: **"Men deserve fine things too."**

The project started as a multi-warehouse inventory sync system and was rebuilt as a customer-facing store. The stock-safety ideas from the original were kept, because they matter for any shop.

## Who it is for
- Men who want good basics and accessories without browsing thousands of items.
- The owner, who adds products and watches stock from a simple admin page.

## Catalog
| Section | Types |
|---|---|
| Upperwear | T-shirts, Shirts, Kurtas |
| Lowerwear | Trackpants, Joggers, Chinos, Jeans |
| Accessories | Watches, Necklaces, Bracelets, Wallets, Belts |

## Design principles
- **Quiet luxury:** dark, gold accent, serif headings, lots of space.
- **Photos first:** moody backgrounds, one subject centered so it works on phone and desktop.
- **Motion with purpose:** a pinned scroll story, soft reveals; reduced-motion users get no heavy animation.
- **Light and dark:** follows the device, user can override.
- **Simple backend:** only what a shop needs: stock, orders, login.

## Main user journeys
1. **Browse:** home, then shop, filter or search, open a product.
2. **Buy:** pick size, add to cart, log in with email code or Google, enter address, place order, see confirmation.
3. **Track:** account page lists past orders.
4. **Manage (owner):** `/admin`, add product with photos and per-size stock, switch Draft/Live, update order status.

## What makes it different
- Typo-tolerant search written in code (no extra server).
- Atomic stock reservation, safe under many simultaneous buyers (tested with parallel orders).
- Passwordless login only, so no passwords to leak.
- Same code runs with zero setup locally and with real services in production.

## Current status
| Step | Status |
|---|---|
| 1. Design system + home | Done |
| 2. Backend for stock + admin | Done |
| 3. Shop + product pages | Done |
| 4. Cart + checkout | Done (mock payment) |
| 5. Email OTP + Google login | Done (needs real keys to go live) |
| Payments, Sheets logging, emails | Planned |

## Learning outcomes
Full-stack Next.js, database abstraction, concurrency-safe inventory, secure auth (OTP, OAuth with PKCE, server-side sessions), rate limiting, input validation, and motion design.
