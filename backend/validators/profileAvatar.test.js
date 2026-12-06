import assert from 'node:assert/strict';
import test from 'node:test';
import { validateAvatarDataUrl } from './profileAvatar.js';

test('accepts a valid PNG data URL', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const dataUrl = `data:image/png;base64,${png.toString('base64')}`;

  assert.equal(validateAvatarDataUrl(dataUrl), dataUrl);
});

test('allows removing an existing avatar', () => {
  assert.equal(validateAvatarDataUrl(''), '');
});

test('rejects a mismatched image signature and oversized image', () => {
  assert.throws(() => validateAvatarDataUrl('data:image/png;base64,aGVsbG8='), { status: 400 });

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.alloc(60 * 1024),
  ]);
  assert.throws(
    () => validateAvatarDataUrl(`data:image/png;base64,${png.toString('base64')}`),
    { status: 400 },
  );
});
