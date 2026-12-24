import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNewer } from '../src/native.ts';

test('patch and minor upgrades appear in the Updates tab', () => {
  assert.equal(isNewer('v1.5.197', '1.5.196'), true);
  assert.equal(isNewer('v0.4.0', '0.3.1'), true);
  assert.equal(isNewer('1.10', '1.9'), true);
});
test('same versions and downgrades never offer an update', () => {
  assert.equal(isNewer('v1.5.0', '1.5'), false);
  assert.equal(isNewer('1.4.9', '1.5.1'), false);
  assert.equal(isNewer('1.5.197', '1.5.197.1'), false);
});
test('Windows four-part versions and metadata', () => {
  assert.equal(isNewer('v1.5.0.2+build', '1.5.0.1'), true);
  assert.equal(isNewer('v1.5.197+build', '1.5.197'), false);
});
test('stable replaces equal preview but never the reverse', () => {
  assert.equal(isNewer('1.5.0', '1.5.0-beta.2'), true);
  assert.equal(isNewer('2.0.0-beta.2', '1.5.0'), false);
});
test('unknown or malformed versions are not compared', () => {
  for (const latest of ['unknown', 'v1.foo.3', '1..2', '9e2', '9007199254740993.1']) {
    assert.equal(isNewer(latest, '1.2.0'), false);
  }
  assert.equal(isNewer('1.2', null), false);
  assert.equal(isNewer('1.2', 'unknown'), false);
});
