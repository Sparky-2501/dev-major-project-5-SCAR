# Low-Level Design (LLD)

## 1. Folder map
```
src/
├─ app/
│  ├─ (site)/        page.tsx, shop, product/[slug], cart, checkout, order/[id], login, account
│  ├─ admin/         login + dashboard
│  └─ api/           route handlers
├─ components/       home, shop, cart, checkout, auth, admin, layout, ui
└─ lib/              all logic (see below)
```

## 2. Data models

### Product
| Field | Type | Note |
|---|---|---|
| id | string | random id |
| slug | string | unique, from name |
| name | string | |
| category | `upperwear` / `lowerwear` / `accessories` | |
| subcategory | string | e.g. Chinos |
| price, mrp? | number (₹) | mrp is the crossed-out price |
| description, details[] | text | |
| sizes | `{label, stock}[]` | stock is per size |
| images | string[] | Cloudinary or `/api/media/...` URLs |
| tags | string[] | help search |
| status | `live` / `draft` | draft is hidden |
| createdAt, updatedAt | ISO string | |

### Order
| Field | Type | Note |
|---|---|---|
| id | string | long random, used in confirmation link |
| number | string | readable, e.g. `SCR-4K7P2Q` |
| userId? | string | buyer account |
| items | `{productId, slug, name, image, size, qty, price}[]` | price frozen at order time |
| subtotal, shipping, total | number | calculated on server |
| customer | `{name, phone, email}` | email = verified account email |
| address | `{line1, line2?, city, state, pincode}` | |
| payment | `{method:"test", status:"paid"}` | mock for now |
| status | `placed → packed → shipped → delivered` or `cancelled` | |

### User
`{ id, email, name?, phone?, createdAt, lastLoginAt }`, email unique and lower-cased.

### MongoDB indexes
- products: `id` unique, `slug` unique, `(category, status, createdAt desc)`
- orders: `id` unique, `number` unique, `createdAt desc`
- users: `id` unique, `email` unique

### Redis keys
| Key | Value | TTL |
|---|---|---|
| `otp:{email}` | sha256(secret:email:code) | 10 min |
| `otp:tries:{email}` | counter | 10 min |
| `otp:cd:{email}` | "1" (resend cooldown) | 60 s |
| `otp:rl:ip:{ip}` | counter (max 10) | 1 h |
| `otp:rl:email:{email}` | counter (max 5) | 1 h |
| `sess:{sha256(sessionId)}` | userId | 24 h |

## 3. Store interface (`lib/store`)
```ts
interface Store {
  list, get, getBySlug, create, update, remove      // products
  decrementStock(id, size, qty): Promise<boolean>   // atomic
  incrementStock(id, size, qty): Promise<void>      // rollback / cancel
  createOrder, getOrder, listOrders, setOrderStatus, listOrdersByUser
  getUser, upsertUserByEmail, updateUser
}
```
`getStore()` returns the Mongo store when `MONGODB_URI` is set, else the file store (JSON in `data/`, with an in-process lock queue).

**Atomic stock (Mongo):** `updateOne({id, sizes:{$elemMatch:{label, stock:{$gte:qty}}}}, {$inc:{"sizes.$.stock": -qty}})`. `matchedCount === 0` means not enough stock.

## 4. Order placement algorithm (`lib/orders.ts`)
1. Merge duplicate lines (same product + size).
2. Load each product; reject if missing, draft, or size missing.
3. Take price from DB; compute subtotal and shipping (`free ≥ ₹1,999, else ₹99`).
4. For each line, `decrementStock`. On the first failure, `incrementStock` for every line already taken, return 409.
5. Save order with `userId`, return it.

## 5. Search (`lib/search.ts`)
- Normalize text, split into words, light stemming (plural/-s endings), synonym groups (tee ≈ t-shirt, pants ≈ trackpants/joggers/chinos…).
- Each query word is compared to an index of name, subcategory, tags, category using exact, prefix, and edit-distance matches (typo tolerance grows with word length).
- Every query word must match something; results sorted by score then newest.
- Same signature can later be backed by Elasticsearch: `searchProducts(products, query)`.

## 6. Auth module (`lib/auth.ts`)
| Function | Job |
|---|---|
| `createOtp(email, ip)` | rate limits, generate 6-digit code, store hash, return code or limit error |
| `checkOtp(email, code)` | compare, count tries, lock after 5, delete on success |
| `startUserSession(userId)` | random id → Redis, set cookie |
| `getCurrentUser()` | cookie → Redis → store |
| `endUserSession()` | delete from Redis |
| `safeNext(path)` | allow only same-site paths |
| `sameOrigin(req)` | reject cross-site POST |

Cookie: `scar_session`, httpOnly, SameSite=Lax, Secure in production, 24 h.

**Google flow (`lib/google.ts`):** `/api/auth/google` creates state + PKCE verifier, stores them in a short cookie `scar_oauth` (path-limited, 10 min), redirects to Google. The callback checks state, exchanges code with verifier, reads the verified email, upserts the user, starts a session.

## 7. API reference
All JSON. Errors: `{ "error": "message" }`.

### Public
| Method | Path | Body / query | Result |
|---|---|---|---|
| GET | `/api/products` | `category, type, size, max, q` | live products |
| POST | `/api/cart/validate` | cart lines | fresh prices, stock notes |
| GET | `/api/media/[name]` | | uploaded image (dev storage) |

### Auth and customer
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/auth/otp/request` | `{email}` | 429 on cooldown/limits; returns `devCode` only in dev mode |
| POST | `/api/auth/otp/verify` | `{email, code, next?}` | sets cookie, returns safe `next` |
| GET | `/api/auth/google` | `?next=` | redirect to Google |
| GET | `/api/auth/google/callback` | `code, state` | sets cookie, redirect |
| GET | `/api/auth/me` | | `{user}` or `{user:null}` |
| POST | `/api/auth/logout` | | ends session |
| PATCH | `/api/account` | `{name?, phone?}` | login needed |
| POST | `/api/orders` | `{items, customer, address}` | login needed; 201 / 400 / 401 / 409 |

### Admin (cookie from password login)
| Method | Path | Purpose |
|---|---|---|
| POST | `/api/admin/login`, `/api/admin/logout` | session |
| GET / POST | `/api/admin/products` | list all / create |
| PUT / DELETE | `/api/admin/products/[id]` | update / delete |
| POST | `/api/admin/upload` | image upload (jpg, png, webp, avif, max 8 MB) |
| GET | `/api/admin/orders` | all orders |
| PATCH | `/api/admin/orders/[id]` | change status; cancel returns stock |

## 8. Frontend design
- **Theme:** CSS variables (`--bg`, `--fg`, `--gold`…) switched by the `.dark` class (next-themes, default System).
- **Home:** `Hero` (video or slideshow), `ScrollStory` (GSAP pin, panels fade by scroll), `Categories`, `NewArrivals` rail, `Promise`, `Manifesto`.
- **ScrollStory:** pins an inner section inside a React-owned wrapper and reverts GSAP in a layout effect, so navigating away never breaks React's DOM removal. Portrait images get a framed layout on desktop.
- **Smooth scroll:** Lenis connected to GSAP ticker; disabled for reduced-motion.
- **Cart:** React context + localStorage; validated against the server before checkout.
- **Pages are server-rendered** with live data (`force-dynamic`), client components only where needed.

## 9. Error handling
- Validation failures: 400 with a clear message.
- Not logged in: 401 (API) or redirect to `/login?next=…` (pages).
- Out of stock / changed cart: 409, cart is re-synced with notes.
- Limits: 429.
- Unknown product/order/draft: 404.

## 10. Testing done
Parallel stock race, rollback on partial failure, OTP limits and reuse, session invalidation after logout, forged Origin, open redirect, upload fakes, path traversal, search typos, full browser purchase flow. Not yet automated; adding unit tests for `search`, `orders`, `auth` is the next quality step.

## 11. Known gaps
Mock payment, no confirmation emails, search is in-process, admin uses a shared password, Google/Resend/Redis/Mongo paths need live-key testing.
