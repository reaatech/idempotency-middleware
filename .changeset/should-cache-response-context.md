---
'@reaatech/idempotency-middleware': minor
'@reaatech/idempotency-middleware-express': minor
'@reaatech/idempotency-middleware-koa': minor
---

Add an optional second `shouldCache` argument containing HTTP status and response headers when called through Express or Koa. Existing body-only callbacks remain compatible, and all public duration options retain their millisecond units.
