import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEnvironment } from '../../src/config/env.js';

test('production environment rejects missing required secrets', () => {
  assert.throws(
    () => parseEnvironment({ NODE_ENV: 'production', MONGODB_URI: '' }),
    /Missing required production environment variables/
  );
});

test('development environment allows documented fallback values', () => {
  const config = parseEnvironment({ NODE_ENV: 'development' });
  assert.equal(config.env, 'development');
  assert.equal(config.mongoUri, 'mongodb://localhost:27017/scar_ecommerce');
  assert.equal(config.redisUrl, 'redis://localhost:6379');
});

test('production environment accepts all required configuration', () => {
  const config = parseEnvironment({
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://mongo.example/scar_ecommerce',
    JWT_ACCESS_SECRET: 'test-access-secret',
    JWT_REFRESH_SECRET: 'test-refresh-secret',
    ADMIN_PASSWORD: 'test-admin-password',
  });
  assert.equal(config.env, 'production');
  assert.equal(config.mongoUri, 'mongodb://mongo.example/scar_ecommerce');
});
