# @reaatech/idempotency-middleware-adapter-firestore

## 2.0.0

### Major Changes

- [#45](https://github.com/reaatech/idempotency-middleware/pull/45) [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b) Thanks [@reaatech](https://github.com/reaatech)! - Upgrade the Redis adapter to ioredis 6 and the Firestore adapter to `@google-cloud/firestore` 9. These runtime dependency majors are included in the adapters' 2.0.0 releases alongside the Node.js 22.18 requirement.

- [#45](https://github.com/reaatech/idempotency-middleware/pull/45) [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b) Thanks [@reaatech](https://github.com/reaatech)! - Require Node.js 22.18 or later and test on Node.js 22.18, 24, and 26. Applications on older Node.js versions should remain on the corresponding 1.x package. Express 4/5 and Koa 2/3 peer compatibility is unchanged, and all packages retain dual ESM/CJS output.

### Patch Changes

- Updated dependencies [[`235781b`](https://github.com/reaatech/idempotency-middleware/commit/235781b781e20087232f5413c93fba9beb56b597), [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b), [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b)]:
  - @reaatech/idempotency-middleware@2.0.0

## 1.1.0

### Minor Changes

- [`89680ce`](https://github.com/reaatech/idempotency-middleware/commit/89680ce1db59cb9745932a57f83a7b64598aeec2) Thanks [@reaatech](https://github.com/reaatech)! - - **@reaatech/idempotency-middleware-adapter-firestore** (minor): Runtime dependency @google-cloud/firestore was bumped across a major version (^7.0.0 → ^8.5.0), which transitively affects all consumers of this adapter and may conflict with pinned firestore v7 installs.
