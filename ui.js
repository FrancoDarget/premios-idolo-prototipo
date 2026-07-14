/* ============================================================
   Premios Idolo — Shared UI helpers
   Toasts, auth modal, demo control panel, nav session state.
   ============================================================ */

function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function avatarInner(creator) {
  return creator.photo
    ? `<img src="${creator.photo}" alt="${creator.name}" loading="lazy" onerror="this.parentElement.textContent='${initials(creator.name)}';">`
    : initials(creator.name);
}

const CAT_VAR_MAP = { gaming: '--cat-1', comedia: '--cat-2', lifestyle: '--cat-3', educacion: '--cat-4' };
function catColorVar(categoryId) { return `var(${CAT_VAR_MAP[categoryId] || '--cat-1'})`; }

function toast(message, type = 'info') {
  let region = document.getElementById('toast-region');
  if (!region) {
    region = document.createElement('div');
    region.id = 'toast-region';
    document.body.appendChild(region);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  region.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

/* ---------------- Auth modal ---------------- */
let _authSuccessCb = null;

function injectAuthModal() {
  if (document.getElementById('auth-modal')) return;
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  wrap.id = 'auth-modal';
  wrap.innerHTML = `
    <div class="modal" style="position:relative;">
      <button class="modal-close" onclick="closeAuthModal()">&times;</button>
      <div class="modal-head">
        <h3 style="margin:0;">Tu cuenta de votante</h3>
      </div>
      <div class="tabs">
        <button class="tab-btn active" id="tab-login" onclick="switchAuthTab('login')">Ingresar</button>
        <button class="tab-btn" id="tab-register" onclick="switchAuthTab('register')">Crear cuenta</button>
      </div>
      <div id="pane-login">
        <p class="muted" style="margin-top:0;font-size:0.85rem;">Ingresá con el email que usaste al registrarte.</p>
        <div class="field">
          <label>Email</label>
          <input type="email" id="login-email" placeholder="tu@email.com" />
        </div>
        <button class="btn btn-primary btn-block" onclick="handleLogin()">Ingresar y votar</button>
      </div>
      <div id="pane-register" style="display:none;">
        <p class="muted" style="margin-top:0;font-size:0.85rem;">Necesitamos una cuenta real por voto: así evitamos votos fantasma y los sponsors reciben datos genuinos.</p>
        <div class="field">
          <label>Nombre</label>
          <input type="text" id="reg-name" placeholder="Cómo te llamamos" />
        </div>
        <div class="field">
          <label>Email</label>
          <input type="email" id="reg-email" placeholder="tu@email.com" />
        </div>
        <button class="btn btn-primary btn-block" onclick="handleRegister()">Crear cuenta y votar</button>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
}

function switchAuthTab(which) {
  document.getElementById('tab-login').classList.toggle('active', which === 'login');
  document.getElementById('tab-register').classList.toggle('active', which === 'register');
  document.getElementById('pane-login').style.display = which === 'login' ? 'block' : 'none';
  document.getElementById('pane-register').style.display = which === 'register' ? 'block' : 'none';
}

function openAuthModal(onSuccess) {
  injectAuthModal();
  _authSuccessCb = onSuccess || null;
  document.getElementById('auth-modal').classList.add('open');
}

function closeAuthModal() {
  const m = document.getElementById('auth-modal');
  if (m) m.classList.remove('open');
}

function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  if (!email) { toast('Ingresá un email.', 'error'); return; }
  const res = PI.loginUser(email);
  if (!res.ok) { toast(res.error, 'error'); return; }
  toast('¡Sesión iniciada!', 'success');
  closeAuthModal();
  updateSessionUI();
  if (_authSuccessCb) _authSuccessCb();
}

function handleRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  if (!name || !email) { toast('Completá nombre y email.', 'error'); return; }
  if (!email.includes('@')) { toast('Ingresá un email válido.', 'error'); return; }
  const res = PI.registerUser(name, email);
  if (!res.ok) { toast(res.error, 'error'); return; }
  toast('Cuenta creada. ¡Ya podés votar!', 'success');
  closeAuthModal();
  updateSessionUI();
  if (_authSuccessCb) _authSuccessCb();
}

function requireAuthThen(fn) {
  if (PI.getSession()) { fn(); return; }
  openAuthModal(fn);
}

function logoutUser() {
  PI.clearSession();
  toast('Cerraste sesión.', 'info');
  updateSessionUI();
}

function updateSessionUI() {
  const el = document.getElementById('session-chip');
  if (!el) return;
  const email = PI.getSession();
  if (email) {
    const user = PI.getUsers().find(u => u.email === email);
    el.innerHTML = `<span class="muted" style="font-size:0.82rem;">${user ? user.name : email}</span>
      <button class="btn btn-ghost btn-sm" onclick="logoutUser()">Salir</button>`;
  } else {
    el.innerHTML = `<button class="btn btn-outline-gold btn-sm" onclick="openAuthModal()">Ingresar</button>`;
  }
}

/* ---------------- Demo control panel ---------------- */
const PHASE_LABELS = {
  ronda1: 'Ronda 1 — Inscripción y votación abierta',
  ronda2: 'Ronda 2 — Votación de finalistas',
  resultados: 'Resultados — Ganadores anunciados',
};

function injectDemoPanel() {
  if (document.getElementById('demo-panel')) return;
  const el = document.createElement('div');
  el.id = 'demo-panel';
  el.innerHTML = `
    <div class="dp-title">
      <span>⚙ Panel de demo</span>
      <button class="dp-toggle" onclick="document.getElementById('demo-panel').classList.toggle('collapsed')">–</button>
    </div>
    <div class="dp-body">
      <label style="margin-bottom:4px;">Etapa del evento</label>
      <select id="demo-phase-select" onchange="PI.setPhase(this.value); toast('Etapa cambiada a: ' + PHASE_LABELS[this.value], 'info'); setTimeout(()=>location.reload(), 500);">
        <option value="ronda1">Ronda 1: inscripción + votación</option>
        <option value="ronda2">Ronda 2: finalistas</option>
        <option value="resultados">Resultados finales</option>
      </select>
      <div class="dp-actions">
        <button class="btn btn-ghost btn-sm" style="flex:1;" onclick="if(confirm('Esto borra todos los datos simulados (cuentas, votos, creadores nuevos). ¿Reiniciar?')){PI.resetDemo(); location.reload();}">Reiniciar datos</button>
      </div>
      <div class="hint" style="margin-top:8px;">Simula el paso del tiempo para mostrar todas las etapas sin esperar.</div>
    </div>
  `;
  document.body.appendChild(el);
  document.getElementById('demo-phase-select').value = PI.getPhase();
}

function phaseBadge(phase) {
  if (phase === 'ronda1') return `<span class="badge badge-live"><span class="dot"></span>Ronda 1 en vivo</span>`;
  if (phase === 'ronda2') return `<span class="badge badge-live"><span class="dot"></span>Ronda 2 en vivo</span>`;
  return `<span class="badge badge-winner">🏆 Resultados finales</span>`;
}

document.addEventListener('DOMContentLoaded', () => {
  injectDemoPanel();
  updateSessionUI();
});
