# @reaatech/idempotency-middleware-express

## 2.0.1

### Patch Changes

- [#51](https://github.com/reaatech/idempotency-middleware/pull/51) [`58d2afc`](https://github.com/reaatech/idempotency-middleware/commit/58d2afc390d0f39cda2cd3a93a345527d761a86a) Thanks [@reaatech](https://github.com/reaatech)! - Correct the Quick Start examples to show that cached responses require the same request body with the default cache-key settings, and document that different payloads create different cache entries.

## 2.0.0

### Major Changes

- [#45](https://github.com/reaatech/idempotency-middleware/pull/45) [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b) Thanks [@reaatech](https://github.com/reaatech)! - Require Node.js 22.18 or later and test on Node.js 22.18, 24, and 26. Applications on older Node.js versions should remain on the corresponding 1.x package. Express 4/5 and Koa 2/3 peer compatibility is unchanged, and all packages retain dual ESM/CJS output.

### Minor Changes

- [#45](https://github.com/reaatech/idempotency-middleware/pull/45) [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b) Thanks [@reaatech](https://github.com/reaatech)! - Preserve an Express claim until the handler writes its response, and cache eligible `json`, `send`, and `end` responses even after the client disconnects. Retries can therefore replay a delayed response without executing the mutation twice. Claims for abandoned handlers still expire after `lockTtl`.

- [#45](https://github.com/reaatech/idempotency-middleware/pull/45) [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b) Thanks [@reaatech](https://github.com/reaatech)! - Add an optional second `shouldCache` argument containing HTTP status and response headers when called through Express or Koa. Existing body-only callbacks remain compatible, and all public duration options retain their millisecond units.

### Patch Changes

- Updated dependencies [[`235781b`](https://github.com/reaatech/idempotency-middleware/commit/235781b781e20087232f5413c93fba9beb56b597), [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b), [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b)]:
  - @reaatech/idempotency-middleware@2.0.0
