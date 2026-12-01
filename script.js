const form = document.querySelector('#login-form');
const message = document.querySelector('#form-message');
const password = document.querySelector('#password');
const toggle = document.querySelector('#toggle-password');
const demoUser = 'owner';
const demoPassword = 'devaisback';

toggle.addEventListener('click', () => {
  const isPassword = password.type === 'password';
  password.type = isPassword ? 'text' : 'password';
  toggle.textContent = isPassword ? 'HIDE' : 'SHOW';
  toggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const username = document.querySelector('#username');
  if (!username.value.trim() || !password.value) {
    message.textContent = 'Username aur password dono enter karo.';
    message.className = 'form-message error';
    (!username.value.trim() ? username : password).focus();
    return;
  }
  if (username.value.trim() !== demoUser || password.value !== demoPassword) {
    message.textContent = 'Login details match nahi hue. Dobara try karo.';
    message.className = 'form-message error';
    username.focus();
    return;
  }
  renderDashboard();
});

function makeKey() { const bytes = crypto.getRandomValues(new Uint8Array(8)); return `SB-${[...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase()}`; }

function getKeys() { return JSON.parse(localStorage.getItem('src-beast-keys') || '[]'); }
function saveKeys(keys) { localStorage.setItem('src-beast-keys', JSON.stringify(keys)); }
const prices = {'2h':50,'5h':80,'12h':120,'1d':180,'3d':400,'7d':700,'14d':1200,'1m':2500,'2m':4500,'3m':6500,'4m':8500,'365d':15000};
const durationNames = {'2h':'2 hours','5h':'5 hours','12h':'12 hours','1d':'1 day','3d':'3 days','7d':'7 days','14d':'14 days','1m':'1 month','2m':'2 months','3m':'3 months','4m':'4 months','365d':'365 days'};
function durationMs(value) { return ({'2h':7200000,'5h':18000000,'12h':43200000,'1d':86400000,'3d':259200000,'7d':604800000,'14d':1209600000,'1m':2592000000,'2m':5184000000,'3m':7776000000,'4m':10368000000,'365d':31536000000})[value]; }
function renderDashboard() {
  const card = document.querySelector('.login-card');
  card.innerHTML = `<div class="dash-top"><div><p class="eyebrow"><span></span> ACCESS GRANTED</p><h2>Owner control room</h2><p>Manage your balance, keys, and server access.</p></div><span class="live-tag">LIVE</span></div><nav class="panel-tabs" aria-label="Panel sections"><button class="tab-btn active" data-view="overview-view">Overview</button><button class="tab-btn" data-view="generate-view">Generate key</button><button class="tab-btn" data-view="keys-view">View keys</button></nav><section id="overview-view" class="panel-view"><div class="balance-card"><span>AVAILABLE BALANCE</span><strong>₹<b id="balance-value">40,000</b></strong><small>Key charges are deducted automatically.</small></div><div class="stats"><div><strong id="total-keys">0</strong><small>TOTAL KEYS</small></div><div><strong id="active-keys">0</strong><small>ACTIVE</small></div><div><strong id="device-count">1–5</strong><small>DEVICE LIMIT</small></div></div><p class="panel-note">Har duration ka fixed price hai. Generate karne se pehle balance check hota hai.</p></section><section id="generate-view" class="panel-view hidden-view"><form id="key-form" class="key-form"><div class="form-row"><div class="field"><label for="game-name">Game name</label><input id="game-name" value="BGMI" required /></div><div class="field"><label for="max-devices">Max devices</label><select id="max-devices"><option value="1">1 device</option><option value="2">2 devices</option><option value="5">5 devices</option></select></div></div><div class="field"><label for="key-duration">Key duration</label><select id="key-duration"><option value="2h">2 hours — ₹50</option><option value="5h">5 hours — ₹80</option><option value="12h">12 hours — ₹120</option><option value="1d">1 day — ₹180</option><option value="3d">3 days — ₹400</option><option value="7d">7 days — ₹700</option><option value="14d">14 days — ₹1,200</option><option value="1m">1 month — ₹2,500</option><option value="2m">2 months — ₹4,500</option><option value="3m">3 months — ₹6,500</option><option value="4m">4 months — ₹8,500</option><option value="365d">365 days — ₹15,000</option></select></div><button class="submit-btn" type="submit">Generate new key <span>＋</span></button><p class="form-message" id="dash-message" role="status" aria-live="polite"></p></form></section><section id="keys-view" class="panel-view hidden-view"><div class="actions"><strong>Key actions</strong><button type="button" id="delete-unused">Delete unused keys <span>↗</span></button><button type="button" id="delete-expired">Delete expired keys <span>↗</span></button><button type="button" class="danger-action" id="reset-keys">Reset all keys <span>↗</span></button></div><div class="key-list-head"><strong>Generated keys</strong><span id="key-count">0 keys</span></div><div id="key-list" class="key-list"></div></section>`;
  document.querySelectorAll('.tab-btn').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('.tab-btn').forEach(item => item.classList.remove('active')); document.querySelectorAll('.panel-view').forEach(item => item.classList.add('hidden-view')); button.classList.add('active'); document.querySelector(`#${button.dataset.view}`).classList.remove('hidden-view'); }));
  document.querySelector('#key-form').addEventListener('submit', (event) => { event.preventDefault(); const duration = document.querySelector('#key-duration').value; const balance = Number(localStorage.getItem('src-beast-balance') || 40000); if (balance < prices[duration]) { document.querySelector('#dash-message').textContent = `Failed: balance ₹${balance.toLocaleString('en-IN')} hai, lekin is key ki price ₹${prices[duration].toLocaleString('en-IN')} hai.`; document.querySelector('#dash-message').className = 'form-message error'; return; } localStorage.setItem('src-beast-balance', String(balance - prices[duration])); const keys = getKeys(); keys.unshift({ id: crypto.randomUUID(), key: makeKey(), game: document.querySelector('#game-name').value.trim() || 'BGMI', maxDevices: Number(document.querySelector('#max-devices').value), usedDevices: 0, price: prices[duration], createdAt: Date.now(), expiresAt: Date.now() + durationMs(duration), duration }); saveKeys(keys); renderDashboard(); document.querySelector('#dash-message').textContent = `Key generated. ₹${prices[duration].toLocaleString('en-IN')} balance se deduct hua.`; });
  document.querySelector('#delete-unused').addEventListener('click', () => { saveKeys(getKeys().filter(item => item.usedDevices > 0)); renderDashboard(); });
  document.querySelector('#delete-expired').addEventListener('click', () => { saveKeys(getKeys().filter(item => item.expiresAt > Date.now())); renderDashboard(); });
  document.querySelector('#reset-keys').addEventListener('click', () => { if (confirm('Reset all generated keys?')) { saveKeys([]); renderDashboard(); } });
  refreshKeys();
}
function refreshKeys() { const keys = getKeys(); const now = Date.now(); document.querySelector('#total-keys').textContent = keys.length; document.querySelector('#active-keys').textContent = keys.filter(item => item.expiresAt > now && item.usedDevices < item.maxDevices).length; document.querySelector('#key-count').textContent = `${keys.length} key${keys.length === 1 ? '' : 's'}`; document.querySelector('#key-list').innerHTML = keys.length ? keys.map(item => { const expired = item.expiresAt <= now; const full = item.usedDevices >= item.maxDevices; return `<article class="key-row"><div><code>${item.key}</code><small>${item.game} · ${item.maxDevices} device${item.maxDevices > 1 ? 's' : ''} · ${formatExpiry(item.expiresAt)}</small></div><span class="key-status ${expired || full ? 'off' : ''}">${expired ? 'EXPIRED' : full ? 'FULL' : 'ACTIVE'}</span><button class="copy-small" data-key="${item.key}" type="button" aria-label="Copy ${item.key}">Copy</button></article>`; }).join('') : '<p class="empty-state">No keys yet. Create your first BGMI key above.</p>'; document.querySelectorAll('.copy-small').forEach(button => button.addEventListener('click', async () => { await navigator.clipboard?.writeText(button.dataset.key); button.textContent = 'Copied'; })); }
function formatExpiry(time) { const remaining = time - Date.now(); if (remaining <= 0) return 'expired'; const hours = Math.ceil(remaining / 3600000); return hours < 24 ? `expires in ${hours}h` : `expires in ${Math.ceil(hours / 24)}d`; }
setInterval(() => { const balance = document.querySelector('#balance-value'); if (balance) balance.textContent = Number(localStorage.getItem('src-beast-balance') || 40000).toLocaleString('en-IN'); }, 250);
