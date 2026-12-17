// places.js needs a browser (Leaflet, DOM), so this guards its source: a place from a third-party
// Overpass server with an unknown or malicious type must be dropped before any markup is built.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/ui/places.js', import.meta.url), 'utf8');
const addPlace = src.slice(src.indexOf('function addPlace'), src.indexOf('function style'));

test('addPlace skips a type that is not Kafe or Restoran before building anything', () => {
  const guard = addPlace.indexOf('Object.hasOwn(JENIS, p.type)');
  assert.ok(guard > 0);
  assert.ok(guard < addPlace.indexOf('createElement'));
  assert.ok(guard < addPlace.indexOf('li.className'));
});

test('server data never goes into a template literal that feeds innerHTML', () => {
  assert.doesNotMatch(addPlace, /innerHTML = `[^`]*\$\{p\./);
  assert.doesNotMatch(addPlace, /icon\(IKON\[p\.type\]\)[^;]*\$\{/);
});
