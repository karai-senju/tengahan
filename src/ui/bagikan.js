// Bagikan button (sticky footer), its toast and manual-copy dialog, and the read-only Link Bagikan view.
import { onChange, linkRusak } from '../app.js';
import { buatLinkBagikan } from '../core.js';
import { icon } from './icons.js';

const foot = document.getElementById('panel-foot');
const header = document.querySelector('.panel header');
const tagline = header.querySelector('.tagline');

foot.innerHTML = `
  <div class="bagikan-foot">
    <button class="btn-primary bagikan-tombol" type="button" disabled>${icon('share')}Bagikan</button>
    <small class="bagikan-catatan">${icon('eye', 'sm')}Lokasi Rumah tidak ikut dibagikan.</small>
  </div>`;
const tombol = foot.querySelector('.bagikan-tombol');

// Always in the tree (empty while idle) so screen readers announce the text when it is filled in.
const toast = Object.assign(document.createElement('p'), { className: 'bagikan-toast' });
toast.setAttribute('role', 'status');
const dialog = document.createElement('dialog');
dialog.className = 'bagikan-dialog';
dialog.setAttribute('aria-labelledby', 'bagikan-judul');
dialog.innerHTML = `
  <button class="bagikan-x" type="button" aria-label="Tutup">${icon('x')}</button>
  <h2 id="bagikan-judul">Salin Link Bagikan</h2>
  <p>Browser ini belum bisa membagikan langsung. Salin link di bawah, lalu tempel di grup WhatsApp. Lokasi Rumah tidak ikut.</p>
  <div class="bagikan-kotak">
    <input class="bagikan-link" type="text" readonly aria-label="Link Bagikan">
    <button class="bagikan-salin" type="button">Salin</button>
  </div>`;
foot.append(toast); // above the button, inside the sticky footer (see bagikan.css)
document.body.append(dialog);
const field = dialog.querySelector('.bagikan-link');

let state;
let timer;
function tampilkanToast() {
  toast.innerHTML = `${icon('check')}Link Bagikan sudah disalin.`;
  toast.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => { toast.classList.remove('show'); toast.textContent = ''; }, 3500);
}

async function bagikan() {
  const link = buatLinkBagikan(location.href, state.titikTengah, state.filter);
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Tengahan', text: 'Titik tengah dan tempat nongkrong kita:', url: link });
      return; // the share sheet is its own confirmation
    }
    await navigator.clipboard.writeText(link);
    return tampilkanToast();
  } catch (e) {
    if (e?.name === 'AbortError') return; // the person closed the share sheet
  }
  // No share and no clipboard: show the link to copy by hand.
  field.value = link;
  dialog.showModal();
  field.select();
}
tombol.addEventListener('click', bagikan);

const tutup = () => { dialog.close(); tombol.focus(); };
dialog.querySelector('.bagikan-x').addEventListener('click', tutup);
dialog.addEventListener('close', () => tombol.focus()); // Esc closes natively
dialog.addEventListener('click', (e) => { if (e.target === dialog) tutup(); }); // backdrop tap
dialog.querySelector('.bagikan-salin').addEventListener('click', () => {
  field.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* text stays selected */ }
  if (ok) { dialog.close(); tampilkanToast(); }
});

onChange((next) => {
  state = next;
  if (!next.readOnly) tombol.disabled = !next.titikTengah;
});

if (linkRusak) {
  history.replaceState(null, '', location.pathname + location.search);
  header.insertAdjacentHTML('afterend', `
    <p class="alert danger" role="alert">${icon('alert')}<span><b>Link ini tidak bisa dibuka.</b> Mungkin terpotong waktu disalin. Minta temanmu membagikan ulang, atau langsung isi Lokasi Rumah kalian di bawah.</span></p>`);
}

// A Link Bagikan opened in a tab already showing Tengahan only changes the hash.
addEventListener('hashchange', () => location.reload());

if (state.readOnly) {
  document.body.classList.add('readonly');
  tagline.textContent = 'Teman kamu membagikan titik tengah ini.';
  tagline.insertAdjacentHTML('afterend', `<span class="bagikan-pill">${icon('eye', 'sm')}Tampilan saja</span>`);
  tombol.innerHTML = 'Buat tengahan sendiri';
  tombol.disabled = false;
  foot.querySelector('.bagikan-catatan').lastChild.textContent = 'Lokasi Rumah siapa pun tidak ada di link ini.';
  tombol.removeEventListener('click', bagikan);
  tombol.addEventListener('click', () => { // dropping only the hash is no page load, so reload for fresh state
    history.replaceState(null, '', location.pathname + location.search);
    location.reload();
  });
}
