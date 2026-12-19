# High-Level Design (HLD)

## 1. Goals
- Show a premium catalog and let a logged-in user buy it.
- Never oversell stock, even with many simultaneous buyers.
- Passwordless, secure login.
- One codebase that runs with zero setup locally and with real services in production.

**Non-goals (for now):** real payment gateway, multi-warehouse, marketplace features, reviews.

## 2. System context

```mermaid
flowchart LR
  U[Customer browser] -->|HTTPS| N[Scar - Next.js app]
  A[Owner / Admin] -->|/admin| N
  N --> M[(MongoDB)]
  N --> R[(Redis - Upstash)]
  N --> C[Cloudinary]
  N --> E[Resend email]
  N <-->|OAuth| G[Google]
```

## 3. Architecture
One Next.js app contains both the UI and the backend (route handlers). Backend code is kept in `src/lib` and `src/app/api`, so it can be moved into its own service later.

```mermaid
flowchart TB
  subgraph Browser
    P[Pages + React components]
    CS[Cart in localStorage]
  end
  subgraph Next.js server
    SC[Server components / pages]
    API[Route handlers /api/*]
    L[Domain logic: orders, pricing, search, auth]
    ST[Store interface]
  end
  P --> SC
  P --> API
  CS -.validated by.-> API
  SC --> L
  API --> L
  L --> ST
  ST --> MG[(MongoDB)]
  ST --> FS[(JSON files - dev)]
  L --> KV[kv.ts]
  KV --> RD[(Upstash Redis)]
  KV --> MEM[(In-memory - dev)]
```

## 4. Main components
| Component | Responsibility |
|---|---|
| Frontend pages | home, shop, product, cart, checkout, order, login, account, admin |
| Route handlers | HTTP API, validation, auth checks |
| Store layer | one interface, two backends (MongoDB, JSON file) |
| KV layer | OTPs, rate limits, login sessions (Redis or memory) |
| Mailer | sends OTP email through Resend |
| Google module | OAuth code flow with PKCE |
| Upload module | image check + Cloudinary or local disk |

## 5. Data stores
| Store | Holds | Why |
|---|---|---|
| MongoDB | products, orders, users | flexible documents, indexes, atomic `$inc` |
| Redis | OTP hashes, rate counters, sessions (with TTL) | auto-expiry, fast |
| Cloudinary | product images | CDN + resizing |
| Browser localStorage | cart, theme | no account needed to shop |

## 6. Key flows

### 6.1 Login with email OTP
```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Server
  participant K as Redis
  participant E as Resend
  B->>S: POST /api/auth/otp/request (email)
  S->>K: rate-limit check, store hash(code) 10 min
  S->>E: send code
  B->>S: POST /api/auth/otp/verify (email, code)
  S->>K: compare hash, count tries
  S->>K: store session id (24 h)
  S-->>B: httpOnly cookie scar_session
```

### 6.2 Placing an order
```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Server
  participant D as MongoDB
  B->>S: POST /api/orders (cart lines + address)
  S->>S: check login, origin, validate input
  S->>D: read real prices
  loop each line
    S->>D: atomic decrementStock
  end
  alt any line fails
    S->>D: incrementStock for lines already taken
    S-->>B: 409 out of stock
  else all ok
    S->>D: save order
    S-->>B: 201 order id
  end
```

### 6.3 Admin adds a product
Admin logs in with password, gets a signed cookie, uploads images (checked by file signature), saves the product with per-size stock, sets it Live. Only Live products appear publicly.

## 7. Security design
- **Auth:** OTP hashed with a secret, 10 min life, 5 tries, one use, per-IP and per-email limits; Google with PKCE and state; sessions stored server-side so logout is real.
- **Admin:** HMAC-signed cookie, constant-time password check, login rate limit.
- **Input:** Zod validation on every write endpoint.
- **Abuse:** Origin check on POST routes, open-redirect guard, upload signature check, path-traversal guard on media route.
- **Money:** prices always taken from the database, never from the browser.

## 8. Concurrency and consistency
Stock is changed only by an atomic conditional update (`stock >= qty` then `$inc`). Two buyers for the last item: exactly one wins. Multi-line orders roll back on failure. (Tested: 10 parallel buys on stock 2 gave exactly 2 successes.)

## 9. Scalability and limits
- Stateless app servers (state is in Mongo/Redis), so it can scale horizontally.
- Search runs in the app over live products; fine for hundreds to low thousands. Replace with Elasticsearch beyond that (same function signature).
- Images served by CDN.

## 10. Deployment
Vercel or any Node host + MongoDB Atlas + Upstash + Cloudinary + Resend. No Docker needed.

## 11. Future work
Payment gateway, Google Sheet order log, confirmation emails, Elasticsearch, admin OTP login, split backend service.
