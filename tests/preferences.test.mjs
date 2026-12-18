import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFavorites, readPreferences, writeHubStorage } from '../src/preferences.ts';

function storage(values) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }});
}

test('invalid saved JSON shapes fall back instead of crashing the Hub', () => {
  storage(new Map([['zh-favorites','null'],['zh-preferences','[]']]));
  assert.deepEqual(readFavorites(), []);
  assert.deepEqual(readPreferences(), { checkOnStart: true, compact: false, reducedMotion: false });
});

test('good fields survive partial corruption and can be saved again', () => {
  storage(new Map([['zh-favorites','["a","a",null,"b"]'],['zh-preferences','{"compact":true,"checkOnStart":"false"}']]));
  assert.deepEqual(readFavorites(), ['a', 'b']);
  assert.deepEqual(readPreferences(), { checkOnStart: true, compact: true, reducedMotion: false });
  writeHubStorage('zh-favorites', ['c']);
  assert.deepEqual(readFavorites(), ['c']);
});

test('a denied storage getter cannot crash reads or writes', () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw Error('denied'); } });
  assert.deepEqual(readFavorites(), []);
  assert.equal(readPreferences().checkOnStart, true);
  assert.doesNotThrow(() => writeHubStorage('zh-favorites', ['a']));
});
