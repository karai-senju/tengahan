// Icon sprite lives inline in index.html (<symbol id="i-NAME">). Safe to put in innerHTML.
export const icon = (name, cls = '') =>
  `<svg class="ic${cls ? ` ${cls}` : ''}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
