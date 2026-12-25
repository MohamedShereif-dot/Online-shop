import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getUserIdFromToken,
  isTokenValid,
  parseJwtPayload,
} from '../src/constants/jwt.js';

function makeJwt(payloadObj) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString(
    'base64url'
  );
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  return `${header}.${payload}.signature`;
}

describe('JWT helpers', () => {
  it('parses a valid base64url JWT payload', () => {
    const token = makeJwt({ id: 'user-123', role: 'user', exp: 2000000000 });
    const decoded = parseJwtPayload(token);
    assert.equal(decoded.id, 'user-123');
    assert.equal(getUserIdFromToken(token), 'user-123');
  });

  it('returns false for expired tokens and true for valid future tokens', () => {
    const nowMs = 1_700_000_000_000;
    const expired = makeJwt({ id: 'u1', exp: 1_699_999_000 });
    const active = makeJwt({ id: 'u1', exp: 1_700_001_000 });

    assert.equal(isTokenValid(expired, nowMs), false);
    assert.equal(isTokenValid(active, nowMs), true);
  });

  it('handles malformed or empty tokens safely', () => {
    assert.equal(parseJwtPayload(null), null);
    assert.equal(parseJwtPayload('not.a.valid-json'), null);
    assert.equal(isTokenValid(''), false);
    assert.equal(getUserIdFromToken('bad'), null);
  });
});
