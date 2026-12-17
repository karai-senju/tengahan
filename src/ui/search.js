// Address search, "Pakai lokasi saya" and reverse lookup, added to each Peserta row.
import { onChange, setLokasiRumah } from '../app.js';
import { namaPeserta } from '../core.js';
import { icon } from './icons.js';
import { searchAddress, reverseAddress } from '../data/photon.js';

const MIN_CHARS = 3;
const DEBOUNCE_MS = 400; // keeps typing within Photon's fair use
const ERRORS = {
  offline: 'Tidak ada internet. Coba lagi nanti.',
  busy: 'Layanan alamat sedang sibuk. Coba lagi sebentar lagi.',
  failed: 'Alamat tidak ditemukan. Coba tulis nama jalan atau daerahnya saja, atau tekan “Pilih” lalu ketuk peta.',
};
const GEO_ERRORS = {
  1: 'Izin lokasi ditolak. Ketik alamat kamu di atas, atau izinkan lokasi di pengaturan browser.',
  2: 'Lokasi tidak tersedia. Ketik alamat atau ketuk peta saja.',
  3: 'Lokasi terlalu lama didapat. Ketik alamat atau ketuk peta saja.',
};

const list = document.getElementById('peserta-list');
const rows = new Map(); // Peserta id -> {input, saran, pesan}
const known = new Map(); // Peserta id -> Lokasi Rumah we already have an address for
const reverseTimers = new Map();
const reverseAborts = new Map();

const same = (a, b) => a && b && a.lat === b.lat && a.lon === b.lon;
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

function addRow(id, li) {
  const info = li.querySelector('.info');
  const uid = `saran-${id}`;
  const input = Object.assign(document.createElement('input'), { type: 'text', className: 'alamat-input', placeholder: 'Ketik alamat…', autocomplete: 'off' });
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', uid);
  const saran = Object.assign(document.createElement('ul'), { id: uid, className: 'saran' });
  saran.setAttribute('role', 'listbox');
  saran.setAttribute('aria-label', 'Saran alamat');
  const pesan = Object.assign(document.createElement('p'), { className: 'pesan' }); // plain status
  pesan.setAttribute('role', 'status');
  const galat = Object.assign(document.createElement('p'), { className: 'galat' }); // errors
  galat.setAttribute('role', 'alert');
  const gps = document.createElement('button');
  gps.type = 'button';
  gps.className = 'btn lokasi-saya';
  gps.innerHTML = `${icon('locate')}Pakai lokasi saya`;
  info.querySelector('input').after(input, saran);
  info.append(pesan, galat, gps);
  const row = { input, saran, pesan, galat };
  let abort;
  let active = -1;

  const highlight = (i) => {
    const items = [...saran.children];
    active = items.length ? (i + items.length) % items.length : -1;
    items.forEach((el, j) => el.classList.toggle('on', j === active));
    if (active >= 0) input.setAttribute('aria-activedescendant', items[active].id); else input.removeAttribute('aria-activedescendant');
    items[active]?.scrollIntoView?.({ block: 'nearest' });
  };
  const close = () => { saran.replaceChildren(); active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  row.close = close;
  row.say = (text, isError = false) => {
    pesan.textContent = isError ? '' : text;
    galat.innerHTML = isError && text ? `${icon('alert', 'sm')}<span>${text}</span>` : '';
    if (isError && text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  };
  const pick = (place) => {
    const loc = { lat: place.lat, lon: place.lon };
    known.set(id, loc);
    input.value = place.label;
    close();
    row.say('');
    setLokasiRumah(id, loc);
  };

  const search = debounce(async () => {
    abort?.abort();
    const q = input.value.trim();
    close();
    if (q.length < MIN_CHARS) { row.say(''); return; }
    abort = new AbortController();
    const mine = abort;
    const r = await searchAddress(q, { signal: mine.signal });
    if (mine.signal.aborted) return; // stale
    row.say(r.ok ? (r.results.length ? '' : ERRORS.failed) : ERRORS[r.error], !r.ok ? r.error === 'failed' : true);
    (r.ok ? r.results : []).forEach((place, j) => {
      const [head, ...rest] = place.label.split(', ');
      const item = document.createElement('li');
      item.id = `${uid}-${j}`;
      item.setAttribute('role', 'option');
      item.innerHTML = '<b></b><span></span>';
      item.firstChild.textContent = head;
      item.lastChild.textContent = rest.join(', ');
      item.addEventListener('click', () => { pick(place); input.focus(); });
      saran.append(item);
    });
    input.setAttribute('aria-expanded', String(saran.children.length > 0));
  }, DEBOUNCE_MS);
  input.addEventListener('input', () => { abort?.abort(); search(); });
  saran.addEventListener('mousedown', (e) => e.preventDefault()); // a click picks without blurring the input
  input.addEventListener('focusout', (e) => { if (!saran.contains(e.relatedTarget)) close(); });
  input.addEventListener('keydown', (e) => {
    const open = saran.children.length > 0;
    if (e.key === 'ArrowDown' && open) { e.preventDefault(); highlight(active + 1); }
    else if (e.key === 'ArrowUp' && open) { e.preventDefault(); highlight(active < 0 ? -1 : active - 1); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); saran.children[active].click(); }
    else if (e.key === 'Escape' && open) { e.preventDefault(); close(); }
  });

  gps.addEventListener('click', () => {
    row.say('');
    if (!navigator.geolocation) { row.say(GEO_ERRORS[2]); return; }
    row.say('Mencari lokasi kamu…');
    navigator.geolocation.getCurrentPosition(
      (pos) => { row.say(''); close(); setLokasiRumah(id, { lat: pos.coords.latitude, lon: pos.coords.longitude }); },
      (err) => row.say(GEO_ERRORS[err.code] ?? GEO_ERRORS[2], err.code === 1),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  });
  rows.set(id, row);
  return row;
}

// A pin set by tap, drag or geolocation: look up its address (debounced, stale calls cancelled).
function reverse(id, loc) {
  clearTimeout(reverseTimers.get(id));
  reverseAborts.get(id)?.abort();
  reverseTimers.set(id, setTimeout(async () => {
    const abort = new AbortController();
    reverseAborts.set(id, abort);
    const r = await reverseAddress(loc, { signal: abort.signal });
    const row = rows.get(id);
    if (abort.signal.aborted || !row) return;
    row.input.value = r.ok ? r.label : '';
    row.say(r.ok || r.error === 'failed' ? '' : ERRORS[r.error]); // the pin is placed: never an input error
    row.close();
  }, DEBOUNCE_MS));
}

onChange((state) => {
  for (const id of rows.keys()) {
    if (!state.peserta.some((p) => p.id === id)) { rows.delete(id); known.delete(id); reverseAborts.get(id)?.abort(); clearTimeout(reverseTimers.get(id)); }
  }
  state.peserta.forEach((p, i) => {
    const li = list.children[i];
    if (!li) return; // peserta.js has not drawn this row yet
    const row = rows.get(p.id) ?? addRow(p.id, li);
    row.input.setAttribute('aria-label', `Alamat ${namaPeserta(p.name, i)}`);
    if (p.lokasiRumah && !same(p.lokasiRumah, known.get(p.id))) {
      known.set(p.id, p.lokasiRumah);
      reverse(p.id, p.lokasiRumah);
    }
  });
});
