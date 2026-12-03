// Leaflet wiring: Peserta pins, the Titik Tengah marker and map taps.
import { onChange, setLokasiRumah, tapMap } from '../app.js';
import { namaPeserta } from '../core.js';

const JAKARTA = [-6.2, 106.8166];

// A double tap fires click, click, dblclick: zoom is off and the 2nd click is ignored
// (detail > 1), so one double tap fills one Peserta, not two.
export const map = L.map('map', { doubleClickZoom: false }).setView(JAKARTA, 12);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

map.on('click', (e) => {
  if (e.originalEvent.detail > 1) return;
  tapMap({ lat: e.latlng.lat, lon: e.latlng.lng });
});

const titikTengahMarker = L.marker(JAKARTA, {
  icon: L.divIcon({ className: 'titik-tengah-icon', iconSize: [32, 32] }),
  interactive: false,
  keyboard: false,
  zIndexOffset: 1000,
}).bindTooltip('Titik Tengah', { permanent: true, direction: 'top', offset: [0, -20], className: 'titik-tengah-label' });

const pins = new Map(); // Peserta id -> Leaflet marker
const pinNumbers = new Map(); // Peserta id -> number shown on its pin

// Teal teardrop with the row number (1-5), white edge.
const pinIcon = (n) => L.divIcon({
  className: 'pin-peserta',
  iconSize: [32, 42],
  iconAnchor: [16, 42],
  html: `<svg width="32" height="42" viewBox="-16 -32 32 34" aria-hidden="true"><path d="M0 0C-14-16-16-24-16-31a16 16 0 0 1 32 0c0 7-2 15-16 31z" fill="#1F6F6B" stroke="#fff" stroke-width="2.5"/><text y="-21" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="Nunito,system-ui">${n}</text></svg>`,
});
let dragging = false;
let current;
let lastFitKey = '';

// Leaflet inserts string tooltip content as HTML, so names go in as a text-only element.
const textLabel = (text) => Object.assign(document.createElement('span'), { textContent: text });

function addPin(id, latlng, n) {
  const pin = L.marker(latlng, { draggable: true, icon: pinIcon(n) })
    .bindTooltip(textLabel(''), { permanent: true, direction: 'top', offset: [0, -42], className: 'pin-label' })
    .addTo(map);
  pin.on('dragstart', () => { dragging = true; });
  pin.on('drag', () => {
    const { lat, lng } = pin.getLatLng();
    setLokasiRumah(id, { lat, lon: lng });
  });
  pin.on('dragend', () => { dragging = false; fit(current); });
  pins.set(id, pin);
  pinNumbers.set(id, n);
  return pin;
}

// Fit all pins plus the Titik Tengah, but only when a location changed
// (not on name typing) and not mid-drag.
function fit(state) {
  const points = [...state.peserta.map((p) => p.lokasiRumah), state.titikTengah]
    .filter(Boolean)
    .map((p) => [p.lat, p.lon]);
  const key = JSON.stringify(points);
  if (dragging || key === lastFitKey) return;
  lastFitKey = key;
  if (points.length === 1) map.setView(points[0], Math.max(map.getZoom(), 13));
  else if (points.length > 1) map.fitBounds(points, { paddingTopLeft: [70, 90], paddingBottomRight: [40, 40], maxZoom: 16 });
}

onChange((state) => {
  current = state;
  const ids = new Set(state.peserta.filter((p) => p.lokasiRumah).map((p) => p.id));
  for (const [id, pin] of pins) {
    if (!ids.has(id)) { pin.remove(); pins.delete(id); pinNumbers.delete(id); }
  }
  state.peserta.forEach((p, i) => {
    if (!p.lokasiRumah) return;
    const latlng = [p.lokasiRumah.lat, p.lokasiRumah.lon];
    const pin = pins.get(p.id) ?? addPin(p.id, latlng, i + 1);
    if (pinNumbers.get(p.id) !== i + 1) { pin.setIcon(pinIcon(i + 1)); pinNumbers.set(p.id, i + 1); }
    if (!dragging) pin.setLatLng(latlng);
    pin.setTooltipContent(textLabel(namaPeserta(p.name, i)));
    pin.getElement()?.setAttribute('aria-label', `Lokasi Rumah ${namaPeserta(p.name, i)}, geser untuk memindah`);
  });

  if (state.titikTengah) titikTengahMarker.setLatLng([state.titikTengah.lat, state.titikTengah.lon]).addTo(map);
  else titikTengahMarker.remove();

  fit(state);
});
