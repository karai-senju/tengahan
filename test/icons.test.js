import { test } from 'node:test';
import assert from 'node:assert/strict';
import { icon } from '../src/ui/icons.js';

test('icon() returns the sprite <use> svg, with an optional extra class', () => {
  assert.equal(icon('pin'), '<svg class="ic" aria-hidden="true"><use href="#i-pin"/></svg>');
  assert.equal(icon('pin', 'sm'), '<svg class="ic sm" aria-hidden="true"><use href="#i-pin"/></svg>');
});
