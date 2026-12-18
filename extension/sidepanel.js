// TekAdvisr side panel: shows the live TekAdvisr app and hands it VINs from the page.
const APP_URL = 'https://tekadvisr.com/?panel=1';
const APP_ORIGIN = new URL(APP_URL).origin;
const ALL_SITES = { origins: ['https://*/*', 'http://*/*'] };

const frame = document.getElementById('app');
const statusEl = document.getElementById('status');
const grabBtn = document.getElementById('grab');
const menu = document.getElementById('menu');
const moreBtn = document.getElementById('more');

let appReady = false;
let queuedVin = null;
let statusTimer = null;

frame.src = APP_URL;

/* ─── status line ─── */
function setStatus(html, kind = '', ms = 0) {
  clearTimeout(statusTimer);
  statusEl.className = 'status ' + kind;
  statusEl.innerHTML = html;
  if (ms) statusTimer = setTimeout(() => statusEl.classList.add('hidden'), ms);
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }

/* ─── talk to the app ─── */
window.addEventListener('message', e => {
  if (e.origin !== APP_ORIGIN || e.source !== frame.contentWindow) return;
  if (e.data && e.data.type === 'tekadvisr:ready') {
    appReady = true;
    if (queuedVin) { const v = queuedVin; queuedVin = null; sendVin(v); }
  }
});
frame.addEventListener('load', () => { appReady = false; setTimeout(() => { if (queuedVin && !appReady) { appReady = true; sendVin(queuedVin); queuedVin = null; } }, 2500); });

function sendVin(vin) {
  if (!appReady) { queuedVin = vin; return; }
  frame.contentWindow.postMessage({ type: 'tekadvisr:vin', vin }, APP_ORIGIN);
  setStatus(`Sent VIN <b>${esc(vin)}</b> to TekAdvisr.`, 'ok', 4000);
}

/* ─── Grab VIN from the page ─── */
function scanPageForVins() {
  // Runs inside the web page (and each of its frames).
  const parts = [document.body ? document.body.innerText : ''];
  document.querySelectorAll('input, textarea').forEach(el => { if (el.value) parts.push(el.value); });
  document.querySelectorAll('[title],[value],[data-vin]').forEach(el => {
    parts.push(el.getAttribute('title') || '', el.getAttribute('data-vin') || '');
  });
  return parts.join('\n');
}

async function grabVin() {
  grabBtn.disabled = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (!tab) throw new Error('no-tab');
    let results;
    try {
      results = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: scanPageForVins });
    } catch (err) {
      const msg = String(err && err.message || err);
      if (/chrome:\/\/|extensions gallery|cannot be scripted|edge:\/\//i.test(msg)) {
        setStatus('This page can’t be read by extensions. Open your DMS page and try again.', 'warn');
      } else {
        setStatus('TekAdvisr needs your OK to read VINs on web pages. It only looks when you press Grab VIN.<br><button class="act" id="allow">Allow reading VINs</button>', 'warn');
        document.getElementById('allow').addEventListener('click', async () => {
          if (await chrome.permissions.request(ALL_SITES)) grabVin();
          else setStatus('No problem. You can also highlight the VIN, right-click it, and pick “Send VIN to TekAdvisr”.', 'warn', 8000);
        });
      }
      return;
    }
    const vins = extractVins((results || []).map(r => r.result || '').join('\n'));
    if (vins.length === 0) {
      setStatus('No VIN found on this page. Highlight it, right-click, and pick “Send VIN to TekAdvisr”.', 'warn', 8000);
    } else if (vins.length === 1) {
      sendVin(vins[0]);
    } else {
      setStatus('Found more than one VIN. Which one?<div class="pick">' +
        vins.slice(0, 6).map(v => `<button data-vin="${esc(v)}">${esc(v)}</button>`).join('') + '</div>');
      statusEl.querySelectorAll('[data-vin]').forEach(b => b.addEventListener('click', () => sendVin(b.dataset.vin)));
    }
  } catch (e) {
    setStatus('Couldn’t read this page. Highlight the VIN, right-click, and pick “Send VIN to TekAdvisr”.', 'warn', 8000);
  } finally {
    grabBtn.disabled = false;
  }
}
grabBtn.addEventListener('click', grabVin);

/* ─── VIN sent from the right-click menu ─── */
async function takePending() {
  const { pending } = await chrome.storage.session.get('pending');
  if (!pending) return;
  await chrome.storage.session.remove('pending');
  if (Date.now() - pending.at > 60000) return;
  if (pending.vin) sendVin(pending.vin);
  else if (pending.error) setStatus(esc(pending.error), 'warn', 6000);
}
chrome.storage.onChanged.addListener((changes, area) => { if (area === 'session' && changes.pending && changes.pending.newValue) takePending(); });
takePending();

/* ─── menu ─── */
function closeMenu() { menu.classList.add('hidden'); moreBtn.setAttribute('aria-expanded', 'false'); }
moreBtn.addEventListener('click', e => {
  e.stopPropagation();
  const open = menu.classList.toggle('hidden') === false;
  moreBtn.setAttribute('aria-expanded', String(open));
});
document.addEventListener('click', closeMenu);
document.getElementById('open-site').addEventListener('click', () => chrome.tabs.create({ url: APP_ORIGIN + '/' }));
document.getElementById('mic-setup').addEventListener('click', () => chrome.tabs.create({ url: chrome.runtime.getURL('mic-setup.html') }));
document.getElementById('reload').addEventListener('click', () => { appReady = false; frame.src = APP_URL; });
