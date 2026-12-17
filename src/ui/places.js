// Tempat Nongkrong around the Titik Tengah: list in #places plus map markers, kept in sync.
import { onChange, setFilter } from '../app.js';
import { urutkanMenurutJarak, googleMapsUrl, filterTempat, waktuTempuhMenit, teksWaktuTempuh, namaPeserta } from '../core.js';
import { cariTempatNongkrong, RADIUS_KM } from '../data/overpass.js';
import { map } from './map.js';
import { icon } from './icons.js';

const DEBOUNCE_MS = 800; // search once the Titik Tengah settles, not on every drag frame
const PAUSE_MS = 30000; // Overpass policy: wait 30 s after the server says it is busy
const MAX_SHOWN = 50; // ponytail: only the 50 nearest are shown; add paging if people want more

const MENCARI = 'Mencari tempat nongkrong…';
const JENIS = { cafe: 'Kafe', restaurant: 'Restoran' };
const IKON = { cafe: 'coffee', restaurant: 'utensils' };
// Leaflet circleMarkers can't read CSS variables, so the two dot colours live here.
const WARNA = { cafe: '#8A4F1D', restaurant: '#2F7D4F' };
const NOTE_WAKTU = 'Perkiraan waktu tempuh dari tiap Lokasi Rumah: perkiraan kasar, belum termasuk macet.';
const NOTE_RO = 'Waktu tempuh tidak ditampilkan karena Lokasi Rumah tidak dibagikan.';
const PESAN_ERROR = {
  offline: 'Tidak ada koneksi internet. Periksa koneksimu lalu coba lagi.',
  busy: 'Layanan peta sedang sibuk. Coba lagi sebentar lagi.',
  failed: 'Gagal memuat tempat nongkrong. Coba lagi.',
};

const section = document.getElementById('places');
section.innerHTML = `
  <h2 tabindex="-1">Tempat Nongkrong</h2>
  <div class="filter" role="group" aria-label="Filter jenis tempat">
    <button type="button" data-filter="semua">Semua</button>
    <button type="button" data-filter="kafe">Kafe</button>
    <button type="button" data-filter="restoran">Restoran</button>
  </div>
  <div class="places-status" role="status" aria-live="polite"></div>
  <p class="note waktu-note" hidden></p>
  <ol class="places-list"></ol>`;
const filterButtons = [...section.querySelectorAll('.filter button')];
const catatan = section.querySelector('.waktu-note');
const status = section.querySelector('.places-status');
const list = section.querySelector('.places-list');
const layer = L.layerGroup().addTo(map);
const shown = new Map(); // place id -> {li, marker}

let key = null; // null so the first onChange (no Titik Tengah yet) still shows the hint
let titik = null;
let seq = 0; // bumped on every Titik Tengah change, so stale answers are dropped
let timer;
let inFlight = false;
let pausedUntil = 0;
let highlighted = null;
let halo = null; // red ring under the selected dot
let fetched = null; // {places (sorted, with jarakKm), radiusKm} of the last search, null while none
let state = null; // latest app state: filter and Peserta for the rows

const jarak = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace('.', ',')} km`);
const textLabel = (text) => Object.assign(document.createElement('span'), { textContent: text });

const esc = (t) => Object.assign(document.createElement('i'), { textContent: t }).innerHTML;
const SKELETON = '<li class="skel" aria-hidden="true"></li>'.repeat(2);

// kind: note (plain muted line), warn, loading (spinner + skeletons), error (+ retry), empty (dashed box).
function show(text, { kind = 'note', title = '', icon: ic = 'pin' } = {}) {
  const t = esc(text);
  status.innerHTML = {
    note: `<p class="note">${t}</p>`,
    loading: `<p class="note loading"><span class="spin" aria-hidden="true"></span>${t}</p>`,
    warn: `<div class="alert warn">${icon('pin')}<div class="body">${t}</div></div>`,
    error: `<div class="alert danger">${icon('alert')}<div class="body">${t}<button class="coba-lagi" type="button">${icon('refresh', 'sm')}Coba lagi</button></div></div>`,
    empty: `<div class="empty">${icon(ic)}<b>${esc(title)}</b><span>${t}</span></div>`,
  }[kind];
}

function loading(text) {
  show(text, { kind: 'loading' });
  list.innerHTML = SKELETON;
}

function clear() {
  layer.clearLayers();
  list.replaceChildren();
  shown.clear();
  highlighted = null;
  catatan.hidden = true;
  halo = null;
  list.innerHTML = '';
}

function schedule(ms) {
  clearTimeout(timer);
  timer = setTimeout(search, Math.max(ms, pausedUntil - Date.now()));
}

async function search() {
  if (inFlight) return; // one request at a time; the running search reschedules if stale
  inFlight = true;
  const mine = seq;
  const at = titik;
  const result = await cariTempatNongkrong(at);
  inFlight = false;
  if (!result.ok && result.error === 'busy') pausedUntil = Date.now() + PAUSE_MS;
  if (mine !== seq) {
    if (titik) schedule(DEBOUNCE_MS);
    return;
  }
  if (!result.ok) {
    list.replaceChildren();
    return show(PESAN_ERROR[result.error] ?? PESAN_ERROR.failed, { kind: 'error' });
  }
  fetched = { places: urutkanMenurutJarak(result.places, at), radiusKm: result.radiusKm };
  render();
}

// Rebuild status, rows and markers from the fetched places, the filter and the Peserta.
function render() {
  const keep = highlighted;
  clear();
  const { places: all, radiusKm } = fetched;
  if (!all.length) {
    return show(`Belum ketemu kafe atau restoran dalam ${radiusKm} km dari Titik Tengah. Coba geser Lokasi Rumah.`,
      { kind: 'empty', icon: 'coffee', title: 'Belum ketemu tempat nongkrong' });
  }
  const places = filterTempat(all, state.filter).filter((p) => Object.hasOwn(JENIS, p.type));
  const lines = [];
  const step = RADIUS_KM.indexOf(radiusKm);
  const melebar = step > 0 ? `Tidak ada tempat dalam ${RADIUS_KM[step - 1]} km, menampilkan dalam ${radiusKm} km.` : '';
  if (!places.length) lines.push(`Tidak ada ${state.filter === 'kafe' ? 'kafe' : 'restoran'} dalam ${radiusKm} km. Coba pilih Semua.`);
  else lines.push(places.length > MAX_SHOWN
    ? `${places.length} tempat dalam ${radiusKm} km, ${MAX_SHOWN} terdekat ditampilkan.`
    : `${places.length} tempat dalam ${radiusKm} km, terdekat di atas.`);
  status.innerHTML = '';
  if (melebar) show(melebar, { kind: 'warn' });
  const hitung = lines.join(' ');
  status.insertAdjacentHTML('beforeend', `<p class="note">${esc(hitung)}</p>`);
  const adaWaktu = state.peserta.some((ps) => ps.lokasiRumah);
  catatan.textContent = state.readOnly ? NOTE_RO : NOTE_WAKTU;
  catatan.hidden = !places.length || !(adaWaktu || state.readOnly);
  places.slice(0, MAX_SHOWN).forEach((p) => addPlace(p));
  if (shown.has(keep)) highlight(keep);
}

function addPlace(p) {
  if (!Object.hasOwn(JENIS, p.type)) return; // type comes from a third-party server: never trust it in markup
  const li = document.createElement('li');
  li.className = `place ${p.type}`;
  const pilih = document.createElement('button');
  pilih.type = 'button';
  pilih.className = 'place-pilih';
  pilih.innerHTML = `<span class="place-kepala"><span class="place-nama"></span><span class="badge"></span></span>
    <span class="place-info"></span>`;
  pilih.querySelector('.place-nama').textContent = p.name;
  const badge = pilih.querySelector('.badge');
  badge.classList.add(p.type);
  badge.insertAdjacentHTML('afterbegin', icon(IKON[p.type]));
  badge.append(JENIS[p.type]);
  pilih.querySelector('.place-info').textContent = `${jarak(p.jarakKm)} dari Titik Tengah`;
  const gmaps = document.createElement('a');
  gmaps.className = 'gmaps';
  gmaps.href = googleMapsUrl(p);
  gmaps.target = '_blank';
  gmaps.rel = 'noopener';
  gmaps.innerHTML = `Buka di Google Maps${icon('ext', 'sm')}`;
  gmaps.setAttribute('aria-label', `Buka ${p.name} di Google Maps`);
  const waktu = document.createElement('ul');
  waktu.className = 'place-waktu';
  state.peserta.forEach((ps, i) => {
    if (!ps.lokasiRumah) return;
    waktu.append(Object.assign(document.createElement('li'), {
      textContent: `${namaPeserta(ps.name, i)}: ${teksWaktuTempuh(waktuTempuhMenit(ps.lokasiRumah, p))}`,
    }));
  });
  li.append(pilih, waktu, gmaps);
  list.append(li);

  const marker = L.circleMarker([p.lat, p.lon], style(p.type, false))
    .bindTooltip(textLabel(p.name), { direction: 'top', offset: [0, -6] })
    .addTo(layer);
  shown.set(p.id, { li, marker, type: p.type });
  pilih.addEventListener('click', () => {
    highlight(p.id);
    if (!map.getBounds().contains(marker.getLatLng())) map.panTo(marker.getLatLng());
    document.getElementById('map').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  marker.on('click', () => {
    highlight(p.id);
    li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}

function style(type, active) {
  return { radius: active ? 9 : 7, weight: 2, color: '#fff', fillColor: WARNA[type], fillOpacity: 1 };
}

function highlight(id) {
  const prev = shown.get(highlighted);
  if (prev) {
    prev.li.classList.remove('active');
    prev.marker.setStyle(style(prev.type, false)).closeTooltip();
  }
  halo?.remove();
  const next = shown.get(id);
  highlighted = id;
  next.li.classList.add('active');
  const red = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  halo = L.circleMarker(next.marker.getLatLng(), { radius: 16, color: red, weight: 2, fillColor: red, fillOpacity: 0.25, interactive: false }).addTo(layer);
  next.marker.setStyle(style(next.type, true)).bringToFront().openTooltip();
}

status.addEventListener('click', (e) => {
  if (!e.target.closest('.coba-lagi')) return;
  if (e.detail === 0) section.querySelector('h2').focus(); // keyboard press: the button is about to be replaced
  const wait = Math.ceil((pausedUntil - Date.now()) / 1000);
  loading(wait > 0 ? `Layanan peta masih sibuk. Mencoba lagi dalam ${wait} detik…` : MENCARI);
  schedule(0);
});

filterButtons.forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.filter)));

let rowsKey = ''; // filter + Peserta names and homes: when it changes the rows are rebuilt
onChange((next) => {
  state = next;
  filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === next.filter)));
  const t = next.titikTengah;
  const k = t ? `${t.lat},${t.lon}` : '';
  if (k === key) { // same Titik Tengah: no new search, but filter or Peserta may need new rows
    const rk = JSON.stringify([next.filter, next.peserta.map((p) => [p.name, p.lokasiRumah])]);
    if (rk !== rowsKey && fetched) { rowsKey = rk; render(); }
    return;
  }
  rowsKey = '';
  key = k;
  titik = t;
  fetched = null;
  seq++;
  clearTimeout(timer);
  clear(); // the old list's distances no longer match the new Titik Tengah
  if (!t) {
    return show('Pasang Lokasi Rumah minimal 2 Peserta untuk melihat Tempat Nongkrong di sekitar Titik Tengah.',
      { kind: 'empty', title: 'Belum ada tempat nongkrong' });
  }
  loading(MENCARI);
  schedule(DEBOUNCE_MS);
});
