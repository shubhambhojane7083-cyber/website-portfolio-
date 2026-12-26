import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSessionToken,
  hashPassword,
  isSafeUrl,
  revokeSessionToken,
  timingSafeStringEqual,
  verifyPassword,
  verifySessionToken,
} from './auth.ts';

test('hashPassword and verifyPassword validate matching passwords and reject mismatches', () => {
  const hash = hashPassword('Str0ng!Pass#2026');
  assert.ok(hash.startsWith('scrypt$'));
  assert.equal(verifyPassword('Str0ng!Pass#2026', hash), true);
  assert.equal(verifyPassword('wrong-password', hash), false);
  assert.equal(verifyPassword('Str0ng!Pass#2026', 'invalid-format'), false);
});

test('createSessionToken, verifySessionToken, tampering rejection, and revocation', () => {
  const { token, maxAgeMs } = createSessionToken('admin@example.com', 'Alex', true);
  assert.ok(maxAgeMs > 0);

  const session = verifySessionToken(token);
  assert.ok(session);
  assert.equal(session.email, 'admin@example.com');
  assert.equal(session.name, 'Alex');

  const tampered = token.slice(0, -1) + (token.endsWith('a') ? 'b' : 'a');
  assert.equal(verifySessionToken(tampered), null);

  revokeSessionToken(token);
  assert.equal(verifySessionToken(token), null);
});

test('isSafeUrl permits safe protocols and relative routes while blocking javascript/data/protocol-relative URLs', () => {
  assert.equal(isSafeUrl('https://example.com'), true);
  assert.equal(isSafeUrl('http://localhost:3000/test'), true);
  assert.equal(isSafeUrl('mailto:alex@example.com'), true);
  assert.equal(isSafeUrl('/api/media/photo.png'), true);
  assert.equal(isSafeUrl('#projects'), true);
  assert.equal(isSafeUrl('', true), true);
  assert.equal(isSafeUrl('', false), false);

  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeUrl('//evil.example/payload'), false);
});

test('timingSafeStringEqual handles equal, differing, and mismatched lengths', () => {
  assert.equal(timingSafeStringEqual('secret', 'secret'), true);
  assert.equal(timingSafeStringEqual('secret', 'secrex'), false);
  assert.equal(timingSafeStringEqual('short', 'much-longer'), false);
});
