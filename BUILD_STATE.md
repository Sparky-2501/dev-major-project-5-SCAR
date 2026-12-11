# SCAR Build State

## Current Phase

Module 1: baseline and environment hardening.

## Completed

- [x] Read-only codebase map completed.
- [x] Existing stack identified.
- [x] Stock locking limitation documented.
- [x] Baseline dependencies restored with `npm ci`.
- [x] Environment validation implemented.
- [x] Backend unit tests pass: 3/3.
- [x] Existing in-process concurrency test passes: 1/1.
- [x] Frontend production build passes.

## Active Decisions

- Preserve local demo fallbacks in development/test.
- Reject missing MongoDB and auth secrets in production.
- MongoDB remains the source of truth.
- Redis is used for sessions and distributed locks.
- Elasticsearch is a search index, not an inventory source.

## Module Sequence

1. Baseline and environment hardening - in progress
2. Redis-backed authentication and RBAC
3. MongoDB carts, orders and warehouse models
4. Distributed stock reservations
5. Elasticsearch search
6. Razorpay checkout and webhooks
7. Checkout UI integration
8. Documentation and deployment

## Known Baseline Gaps

- No Redis dependency or session middleware.
- No Elasticsearch dependency or product index.
- No Razorpay package or webhook route.
- Checkout is still simulated in the frontend.
- Existing inventory concurrency is only an in-process Map.
- Existing admin/customer routes do not use protected middleware.
- Frontend and backend dependencies are restored.

## Resume Instructions

Start with Module 1 verification, then implement Module 2 only after all baseline checks pass.
