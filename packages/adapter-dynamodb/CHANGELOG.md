# @reaatech/idempotency-middleware-adapter-dynamodb

## 2.0.0

### Major Changes

- [#45](https://github.com/reaatech/idempotency-middleware/pull/45) [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b) Thanks [@reaatech](https://github.com/reaatech)! - Require Node.js 22.18 or later and test on Node.js 22.18, 24, and 26. Applications on older Node.js versions should remain on the corresponding 1.x package. Express 4/5 and Koa 2/3 peer compatibility is unchanged, and all packages retain dual ESM/CJS output.

### Patch Changes

- [#45](https://github.com/reaatech/idempotency-middleware/pull/45) [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b) Thanks [@reaatech](https://github.com/reaatech)! - Update the AWS DynamoDB SDK dependencies while preserving the adapter API and millisecond TTL contract.
- Updated dependencies [[`235781b`](https://github.com/reaatech/idempotency-middleware/commit/235781b781e20087232f5413c93fba9beb56b597), [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b), [`b401387`](https://github.com/reaatech/idempotency-middleware/commit/b4013878e4f215df8ba3d0c3ae22cbbfc10c2a0b)]:
  - @reaatech/idempotency-middleware@2.0.0

## 1.0.1

### Patch Changes

- [`278274d`](https://github.com/reaatech/idempotency-middleware/commit/278274d2bffd2845df92e7964bd2a9ef4a61844a) Thanks [@reaatech](https://github.com/reaatech)! - - **@reaatech/idempotency-middleware-adapter-dynamodb** (patch): Updates @aws-sdk/\* dependencies to a much newer major line (3.50.0 → 3.1064.0 / 3.996.4) to unblock CI. This is a meaningful runtime dependency upgrade that downstream consumers will pick up, warranting a patch release.

- [#23](https://github.com/reaatech/idempotency-middleware/pull/23) [`2b13d7b`](https://github.com/reaatech/idempotency-middleware/commit/2b13d7b23aee413327ec640e9c8697aabe20e5c0) Thanks [@reaatech](https://github.com/reaatech)! - Fix: CI failing on main: Dependabot

  Closes [#22](https://github.com/reaatech/idempotency-middleware/issues/22)
