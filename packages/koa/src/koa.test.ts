import {
  IdempotencyError,
  IdempotencyErrorCode,
  MemoryAdapter,
} from '@reaatech/idempotency-middleware';
import type { Context } from 'koa';
import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { idempotentKoa } from './index.js';

describe('Koa Middleware E2E', () => {
  let app: Koa;
  let adapter: MemoryAdapter;

  beforeAll(async () => {
    adapter = new MemoryAdapter();
    await adapter.connect();
    app = new Koa();
    app.use(bodyParser());
    app.use(idempotentKoa(adapter, { ttl: 60000 }));

    let counter = 0;
    app.use(async (ctx: Context) => {
      if (ctx.path === '/api/users' && ctx.method === 'POST') {
        counter++;
        ctx.status = 201;
        ctx.body = {
          id: counter,
          name: ctx.request.body,
        };
      } else if (ctx.path === '/api/users' && ctx.method === 'GET') {
        ctx.body = [{ id: 1, name: 'Test' }];
      } else if (ctx.path === '/api/error' && ctx.method === 'POST') {
        ctx.status = 422;
        ctx.body = { error: 'Invalid input' };
      } else {
        ctx.status = 404;
      }
    });
  });

  it('should return same response for duplicate POST requests', async () => {
    const idempotencyKey = 'koa-unique-key-123';

    const response1 = await request(app.callback())
      .post('/api/users')
      .set('Idempotency-Key', idempotencyKey)
      .send({ name: 'John Doe' })
      .expect(201);

    const response2 = await request(app.callback())
      .post('/api/users')
      .set('Idempotency-Key', idempotencyKey)
      .send({ name: 'John Doe' })
      .expect(201);

    expect(response1.body).toEqual(response2.body);
    expect(response1.body).toEqual({ id: 1, name: { name: 'John Doe' } });
  });

  it('should handle concurrent duplicate requests', async () => {
    const idempotencyKey = 'koa-concurrent-key-456';

    const responses = await Promise.all([
      request(app.callback())
        .post('/api/users')
        .set('Idempotency-Key', idempotencyKey)
        .send({ name: 'Jane Doe' })
        .expect(201),
      request(app.callback())
        .post('/api/users')
        .set('Idempotency-Key', idempotencyKey)
        .send({ name: 'Jane Doe' })
        .expect(201),
    ]);

    expect(responses[0].body).toEqual(responses[1].body);
  });

  it('should not cache requests without idempotency key', async () => {
    const response1 = await request(app.callback())
      .post('/api/users')
      .send({ name: 'Test User' })
      .expect(201);

    const response2 = await request(app.callback())
      .post('/api/users')
      .send({ name: 'Test User' })
      .expect(201);

    expect(response1.body.id).not.toBe(response2.body.id);
  });

  it('should skip GET requests by default', async () => {
    const response = await request(app.callback())
      .get('/api/users')
      .set('Idempotency-Key', 'koa-get-key')
      .expect(200);

    expect(response.body).toEqual([{ id: 1, name: 'Test' }]);
  });

  it('should cache error responses', async () => {
    const idempotencyKey = 'koa-error-key-789';

    const response1 = await request(app.callback())
      .post('/api/error')
      .set('Idempotency-Key', idempotencyKey)
      .send({})
      .expect(422);

    const response2 = await request(app.callback())
      .post('/api/error')
      .set('Idempotency-Key', idempotencyKey)
      .send({})
      .expect(422);

    expect(response1.body).toEqual(response2.body);
  });

  it('should use custom error handler for idempotency errors', async () => {
    const customAdapter = new MemoryAdapter();
    await customAdapter.connect();
    const customApp = new Koa();
    customApp.use(bodyParser());

    customAdapter.get = async () => {
      throw new IdempotencyError(IdempotencyErrorCode.STORAGE_ERROR, 'Storage down');
    };

    customApp.use(
      idempotentKoa(customAdapter, {
        ttl: 60000,
        errorHandler: (ctx, err) => {
          ctx.status = err.getStatusCode();
          ctx.body = { custom: true, message: err.message };
        },
      }),
    );

    customApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/test' && ctx.method === 'POST') {
        ctx.body = { ok: true };
      }
    });

    const response = await request(customApp.callback())
      .post('/api/test')
      .set('Idempotency-Key', 'koa-custom-error-key')
      .send({})
      .expect(503);

    expect(response.body).toEqual({ custom: true, message: 'Storage down' });
  });

  it('should use default error handler when no custom handler is set', async () => {
    const defaultAdapter = new MemoryAdapter();
    await defaultAdapter.connect();
    const defaultApp = new Koa();
    defaultApp.use(bodyParser());

    defaultAdapter.get = async () => {
      throw new IdempotencyError(IdempotencyErrorCode.STORAGE_ERROR, 'Storage unavailable');
    };

    defaultApp.use(idempotentKoa(defaultAdapter, { ttl: 60000 }));

    defaultApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/test' && ctx.method === 'POST') {
        ctx.body = { ok: true };
      }
    });

    const response = await request(defaultApp.callback())
      .post('/api/test')
      .set('Idempotency-Key', 'koa-default-error-key')
      .send({})
      .expect(503);

    expect(response.body).toEqual({
      error: 'Storage unavailable',
      code: IdempotencyErrorCode.STORAGE_ERROR,
    });
  });

  it('should propagate non-idempotency errors from downstream middleware', async () => {
    const errorAdapter = new MemoryAdapter();
    await errorAdapter.connect();
    const errorApp = new Koa();
    errorApp.use(bodyParser());
    errorApp.use(idempotentKoa(errorAdapter, { ttl: 60000 }));

    errorApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/boom' && ctx.method === 'POST') {
        throw new Error('Downstream explosion');
      }
    });

    await request(errorApp.callback())
      .post('/api/boom')
      .set('Idempotency-Key', 'koa-boom-key')
      .send({})
      .expect(500);
  });

  it('should not include body hash when includeBodyInKey is false', async () => {
    const noBodyAdapter = new MemoryAdapter();
    await noBodyAdapter.connect();
    const noBodyApp = new Koa();
    noBodyApp.use(bodyParser());
    noBodyApp.use(idempotentKoa(noBodyAdapter, { ttl: 60000, includeBodyInKey: false }));

    let counter = 0;
    noBodyApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/items' && ctx.method === 'POST') {
        counter++;
        ctx.status = 201;
        ctx.body = { count: counter, body: ctx.request.body };
      }
    });

    const response1 = await request(noBodyApp.callback())
      .post('/api/items')
      .set('Idempotency-Key', 'koa-no-body-key')
      .send({ name: 'first' })
      .expect(201);

    const response2 = await request(noBodyApp.callback())
      .post('/api/items')
      .set('Idempotency-Key', 'koa-no-body-key')
      .send({ name: 'second' })
      .expect(201);

    expect(response1.body).toEqual(response2.body);
    expect(counter).toBe(1);
  });

  it('should return cached response after waiting for lock', async () => {
    const waitAdapter = new MemoryAdapter();
    await waitAdapter.connect();

    let acquireCallCount = 0;
    const originalAcquire = waitAdapter.acquireLock.bind(waitAdapter);
    waitAdapter.acquireLock = async (key: string, ttl: number) => {
      acquireCallCount++;
      if (acquireCallCount === 1) {
        return false;
      }
      return originalAcquire(key, ttl);
    };

    let getCallCount = 0;
    waitAdapter.get = async () => {
      getCallCount++;
      if (getCallCount <= 1) {
        return null;
      }
      return {
        response: { cached: true },
        statusCode: 200,
        createdAt: Date.now(),
        ttl: 60000,
      };
    };

    const waitApp = new Koa();
    waitApp.use(bodyParser());
    waitApp.use(idempotentKoa(waitAdapter, { ttl: 60000, lockPollInterval: 50 }));

    waitApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/wait' && ctx.method === 'POST') {
        ctx.body = { fresh: true };
      }
    });

    const response = await request(waitApp.callback())
      .post('/api/wait')
      .set('Idempotency-Key', 'koa-wait-key')
      .send({})
      .expect(200);

    expect(response.body).toEqual({ cached: true });
  });

  it('should return cached response with headers after waiting for lock', async () => {
    const headerAdapter = new MemoryAdapter();
    await headerAdapter.connect();

    let acquireCallCount = 0;
    const originalAcquire = headerAdapter.acquireLock.bind(headerAdapter);
    headerAdapter.acquireLock = async (key: string, ttl: number) => {
      acquireCallCount++;
      if (acquireCallCount === 1) {
        return false;
      }
      return originalAcquire(key, ttl);
    };

    let getCallCount = 0;
    headerAdapter.get = async () => {
      getCallCount++;
      if (getCallCount <= 1) {
        return null;
      }
      return {
        response: { cached: true },
        statusCode: 200,
        headers: { 'x-custom-header': 'test-value' },
        createdAt: Date.now(),
        ttl: 60000,
      };
    };

    const headerApp = new Koa();
    headerApp.use(bodyParser());
    headerApp.use(idempotentKoa(headerAdapter, { ttl: 60000, lockPollInterval: 50 }));

    headerApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/header-wait' && ctx.method === 'POST') {
        ctx.body = { fresh: true };
      }
    });

    const response = await request(headerApp.callback())
      .post('/api/header-wait')
      .set('Idempotency-Key', 'koa-header-wait-key')
      .send({})
      .expect(200);

    expect(response.body).toEqual({ cached: true });
    expect(response.headers['x-custom-header']).toBe('test-value');
  });

  it('should return 409 when lock holder crashes without storing', async () => {
    const conflictAdapter = new MemoryAdapter();
    await conflictAdapter.connect();

    conflictAdapter.acquireLock = async () => false;
    conflictAdapter.waitForLock = async () => undefined;
    conflictAdapter.get = async () => null;

    const conflictApp = new Koa();
    conflictApp.use(bodyParser());
    conflictApp.use(idempotentKoa(conflictAdapter, { ttl: 60000 }));

    conflictApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/conflict' && ctx.method === 'POST') {
        ctx.body = { ok: true };
      }
    });

    const response = await request(conflictApp.callback())
      .post('/api/conflict')
      .set('Idempotency-Key', 'koa-conflict-key')
      .send({})
      .expect(409);

    expect(response.body).toEqual({ error: 'Idempotency-Key In Use' });
  });

  it('should skip caching when shouldCache returns false', async () => {
    const skipAdapter = new MemoryAdapter();
    await skipAdapter.connect();
    const skipApp = new Koa();
    skipApp.use(bodyParser());
    skipApp.use(
      idempotentKoa(skipAdapter, {
        ttl: 60000,
        shouldCache: (body) => {
          if (body && typeof body === 'object' && 'transient' in body) return false;
          return true;
        },
      }),
    );

    let count = 0;
    skipApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/skip' && ctx.method === 'POST') {
        count++;
        ctx.body = { count, transient: true };
      }
    });

    const r1 = await request(skipApp.callback())
      .post('/api/skip')
      .set('Idempotency-Key', 'koa-skip-key')
      .send({})
      .expect(200);
    const r2 = await request(skipApp.callback())
      .post('/api/skip')
      .set('Idempotency-Key', 'koa-skip-key')
      .send({})
      .expect(200);

    expect(r1.body.count).toBe(1);
    expect(r2.body.count).toBe(2);
  });

  it('should return a double-checked cached response when lock release fails', async () => {
    const doubleCheckAdapter = new MemoryAdapter();
    await doubleCheckAdapter.connect();
    let getCalls = 0;
    doubleCheckAdapter.get = async () => {
      getCalls++;
      if (getCalls === 1) return null;
      return {
        response: { cached: true },
        statusCode: 200,
        createdAt: Date.now(),
        ttl: 60000,
      };
    };
    doubleCheckAdapter.releaseLock = async () => {
      throw new Error('Release failed');
    };

    const doubleCheckApp = new Koa();
    doubleCheckApp.use(bodyParser());
    doubleCheckApp.use(idempotentKoa(doubleCheckAdapter, { ttl: 60000 }));
    let downstreamCalls = 0;
    doubleCheckApp.use(async (ctx: Context) => {
      downstreamCalls++;
      ctx.body = { fresh: true };
    });

    const response = await request(doubleCheckApp.callback())
      .post('/api/double-check')
      .set('Idempotency-Key', 'koa-double-check-key')
      .send({})
      .expect(200);

    expect(response.body).toEqual({ cached: true });
    expect(downstreamCalls).toBe(0);
  });

  it('should preserve the response when normal lock release fails', async () => {
    const releaseAdapter = new MemoryAdapter();
    await releaseAdapter.connect();
    releaseAdapter.releaseLock = async () => {
      throw new Error('Release failed');
    };

    const releaseApp = new Koa();
    releaseApp.use(bodyParser());
    releaseApp.use(idempotentKoa(releaseAdapter, { ttl: 60000 }));
    releaseApp.use(async (ctx: Context) => {
      ctx.body = { ok: true };
    });

    const response = await request(releaseApp.callback())
      .post('/api/release-error')
      .set('Idempotency-Key', 'koa-release-error-key')
      .send({})
      .expect(200);

    expect(response.body).toEqual({ ok: true });
  });

  it('should propagate handler errors when caching the error fails', async () => {
    const setAdapter = new MemoryAdapter();
    await setAdapter.connect();
    setAdapter.set = async () => {
      throw new Error('Set failed');
    };

    const setApp = new Koa();
    setApp.use(bodyParser());
    setApp.use(idempotentKoa(setAdapter, { ttl: 60000 }));
    setApp.use(async () => {
      throw new Error('Downstream failure');
    });

    await request(setApp.callback())
      .post('/api/set-error')
      .set('Idempotency-Key', 'koa-set-error-key')
      .send({})
      .expect(500);
  });

  it('should reject keys exceeding maxKeyLength', async () => {
    const longAdapter = new MemoryAdapter();
    await longAdapter.connect();
    const longApp = new Koa();
    longApp.use(bodyParser());
    longApp.use(idempotentKoa(longAdapter, { ttl: 60000, maxKeyLength: 8 }));
    longApp.use(async (ctx: Context) => {
      ctx.body = { ok: true };
    });

    const response = await request(longApp.callback())
      .post('/api/long')
      .set('Idempotency-Key', 'this-is-too-long')
      .send({})
      .expect(400);

    expect(response.body.code).toBe(IdempotencyErrorCode.KEY_REQUIRED);
  });

  it('should accept a custom getKey extractor', async () => {
    const customAdapter = new MemoryAdapter();
    await customAdapter.connect();
    const customApp = new Koa();
    customApp.use(bodyParser());
    customApp.use(
      idempotentKoa(customAdapter, {
        ttl: 60000,
        getKey: (req) => (req as Context).get('X-Custom-Key') || undefined,
      }),
    );

    let count = 0;
    customApp.use(async (ctx: Context) => {
      if (ctx.path === '/api/custom' && ctx.method === 'POST') {
        count++;
        ctx.body = { count };
      }
    });

    await request(customApp.callback())
      .post('/api/custom')
      .set('X-Custom-Key', 'aaa')
      .send({})
      .expect(200);
    const r2 = await request(customApp.callback())
      .post('/api/custom')
      .set('X-Custom-Key', 'aaa')
      .send({})
      .expect(200);

    expect(r2.body).toEqual({ count: 1 });
  });
});
