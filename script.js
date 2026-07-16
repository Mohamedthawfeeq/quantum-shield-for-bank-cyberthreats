/* ============================================================
   QuantumShield - AI Banking Security Platform
   script.js — Full Dashboard Logic
   ============================================================ */

'use strict';

/* ──────────────────────────────────────────────────────────────
   GLOBAL STATE
──────────────────────────────────────────────────────────────── */
const STATE = {
  employees: [],
  feedItems: [],
  feedInterval: null,
  riskInterval: null,
  jeevaRiskStage: 0,
  jeevaRiskValues: [12, 35, 58, 72, 98],
  charts: {},
  alertCount: 3,
  // Tracks manually blocked employees: Set of IDs
  manuallyBlocked: new Set(),
  currentModalId: null,
};

/* ──────────────────────────────────────────────────────────────
   TOAST NOTIFICATIONS
──────────────────────────────────────────────────────────────── */
function showToast(icon, text, type = 'info', duration = 4000) {
  const stack = document.getElementById('toastStack');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icon}</span><span>${text}</span>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('fadeOut');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

/* ──────────────────────────────────────────────────────────────
   CONFIRM DIALOG
──────────────────────────────────────────────────────────────── */
function showConfirm({ icon, title, message, okClass, okLabel, onConfirm }) {
  const overlay  = document.getElementById('confirmOverlay');
  const iconEl   = document.getElementById('confirmIcon');
  const titleEl  = document.getElementById('confirmTitle');
  const msgEl    = document.getElementById('confirmMsg');
  const okBtn    = document.getElementById('confirmOk');
  const cancelBtn= document.getElementById('confirmCancel');

  iconEl.textContent  = icon;
  titleEl.textContent = title;
  msgEl.innerHTML     = message;
  okBtn.textContent   = okLabel;
  okBtn.className     = okClass;

  overlay.classList.add('open');

  const close = () => overlay.classList.remove('open');

  const okHandler = () => { close(); okBtn.removeEventListener('click', okHandler); cancelBtn.removeEventListener('click', close); onConfirm(); };
  okBtn.addEventListener('click', okHandler);
  cancelBtn.addEventListener('click', () => { close(); okBtn.removeEventListener('click', okHandler); });
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); }, { once: true });
}

/* ──────────────────────────────────────────────────────────────
   LOADING SCREEN
──────────────────────────────────────────────────────────────── */
const LOADING_MESSAGES = [
  'INITIALIZING QUANTUM SECURITY ENGINE...',
  'LOADING CRYSTALS-KYBER ALGORITHMS...',
  'VERIFYING CRYSTALS-DILITHIUM SIGNATURES...',
  'CONNECTING TO THREAT INTELLIGENCE FEEDS...',
  'CALIBRATING AI BEHAVIORAL MODELS...',
  'DASHBOARD READY.',
];

(function initLoading() {
  const overlay = document.getElementById('loadingOverlay');
  const status  = document.getElementById('loadingStatus');
  let idx = 0;
  const tick = setInterval(() => {
    status.textContent = LOADING_MESSAGES[idx++] || LOADING_MESSAGES[LOADING_MESSAGES.length - 1];
    if (idx >= LOADING_MESSAGES.length) clearInterval(tick);
  }, 350);
  setTimeout(() => {
    overlay.classList.add('hidden');
    setTimeout(() => overlay.remove(), 600);
    init();
  }, 2200);
})();

/* ──────────────────────────────────────────────────────────────
   LIVE CLOCK
──────────────────────────────────────────────────────────────── */
function startClock() {
  const el = document.getElementById('liveClock');
  const tick = () => {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-IN', { hour12: false });
  };
  tick();
  setInterval(tick, 1000);
}

/* ──────────────────────────────────────────────────────────────
   EMPLOYEE DATA
──────────────────────────────────────────────────────────────── */
const DEPARTMENTS = ['Database', 'IT Security', 'HR', 'Finance', 'Operations', 'Compliance', 'Network', 'Customer Support'];
const ROLES = {
  'Database':         ['DB Admin', 'Data Analyst', 'DBA Lead'],
  'IT Security':      ['Security Analyst', 'SOC Engineer', 'Pen Tester'],
  'HR':               ['HR Manager', 'Recruiter', 'HR Specialist'],
  'Finance':          ['Finance Analyst', 'Auditor', 'Treasury Manager'],
  'Operations':       ['Ops Manager', 'Systems Admin', 'DevOps Engineer'],
  'Compliance':       ['Compliance Officer', 'Risk Manager', 'Legal Analyst'],
  'Network':          ['Network Engineer', 'NOC Analyst', 'Cloud Architect'],
  'Customer Support': ['Support Lead', 'Relationship Manager', 'CRM Specialist'],
};
const DEVICES  = ['MacBook Pro', 'Dell XPS 15', 'Lenovo ThinkPad', 'HP EliteBook', 'Surface Pro 9', 'ASUS ROG'];
const LOCATIONS= ['Chennai HQ', 'Mumbai Branch', 'Bangalore DC', 'Delhi Office', 'Remote - VPN', 'Hyderabad Hub'];
const MODES    = ['Office', 'Remote', 'Hybrid'];

const AVATAR_COLORS = [
  '#3B82F6','#06B6D4','#10B981','#8B5CF6','#EC4899',
  '#F59E0B','#EF4444','#14B8A6','#F97316','#6366F1',
];

const EMPLOYEE_NAMES = [
  'Ravi Shankar', 'Priya Nair', 'Jeeva Kumar', 'Arjun Mehta', 'Sneha Reddy',
  'Vikram Singh', 'Anjali Das', 'Rohit Verma', 'Divya Krishnan', 'Arun Patel',
  'Meena Pillai', 'Karthik Raj', 'Sunita Sharma', 'Deepak Joshi', 'Lakshmi Venkat',
  'Nikhil Gupta', 'Pooja Iyer', 'Sandeep Rao', 'Kavya Thomas', 'Harish Nair',
  'Ananya Bose', 'Suresh Kumar', 'Radha Menon', 'Prasad Tiwari', 'Swati Agarwal',
  'Ramesh Babu', 'Geeta Shah', 'Mohan Lal', 'Bindu Mathew', 'Ajay Srivastava',
  'Varsha Pillai', 'Naresh Jain', 'Chitra Subramaniam', 'Balaji Raman', 'Leela Chakraborty',
  'Dinesh Murthy', 'Asha Fernandez', 'Manoj Khanna', 'Farida Sheikh', 'Sanjay Dubey',
];

function generateEmployees() {
  return EMPLOYEE_NAMES.map((name, i) => {
    const dept   = DEPARTMENTS[i % DEPARTMENTS.length];
    const roles  = ROLES[dept];
    const role   = roles[i % roles.length];
    const isJeeva= name === 'Jeeva Kumar';
    const risk   = isJeeva ? 98 : (i % 3 === 0 ? Math.floor(Math.random() * 30) + 5 : Math.floor(Math.random() * 60) + 5);
    const mode   = i < 22 ? 'Office' : 'Remote';
    const status = isJeeva ? 'locked' : (risk >= 70 ? 'critical' : risk >= 40 ? 'warning' : 'safe');
    return {
      id:       i + 1,
      name,
      initials: name.split(' ').map(n=>n[0]).join(''),
      dept,
      role,
      risk,
      status,
      mode,
      device:   DEVICES[i % DEVICES.length],
      location: LOCATIONS[i % LOCATIONS.length],
      downloads:isJeeva ? 5247 : Math.floor(Math.random() * 300) + 10,
      color:    AVATAR_COLORS[i % AVATAR_COLORS.length],
      isJeeva,
    };
  });
}

/* ──────────────────────────────────────────────────────────────
   KPI CARDS
──────────────────────────────────────────────────────────────── */
const KPI_DATA = [
  { label: 'Total Employees', value: 40,   icon: '👥', cls: 'kpi-blue',    trend: '↑ 2 this month' },
  { label: 'Safe',            value: 33,   icon: '✅', cls: 'kpi-emerald',  trend: '▼ 1 from yesterday' },
  { label: 'Warning',         value: 3,    icon: '⚠️', cls: 'kpi-orange',   trend: '▲ 1 this hour' },
  { label: 'Critical',        value: 4,    icon: '🚨', cls: 'kpi-red',      trend: '▲ 2 this hour' },
  { label: 'Remote',          value: 18,   icon: '🌐', cls: 'kpi-cyan',     trend: '45% of workforce' },
  { label: 'Office',          value: 22,   icon: '🏢', cls: 'kpi-purple',   trend: '55% of workforce' },
  { label: 'Average Risk',    value: '28%', icon: '📊', cls: 'kpi-orange',  trend: '▲ 6% from baseline' },
];

function renderKPIs() {
  const grid = document.getElementById('kpiGrid');
  grid.innerHTML = KPI_DATA.map(k => `
    <div class="glass kpi-card ${k.cls}" role="img" aria-label="${k.label}: ${k.value}">
      <div class="kpi-icon">${k.icon}</div>
      <div class="kpi-value" data-target="${typeof k.value === 'number' ? k.value : ''}">${typeof k.value === 'number' ? '0' : k.value}</div>
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-trend">${k.trend}</div>
    </div>
  `).join('');

  /* Animate counters */
  document.querySelectorAll('.kpi-value[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    if (isNaN(target)) return;
    let current = 0;
    const step  = Math.ceil(target / 40);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, 40);
  });
}

/* ──────────────────────────────────────────────────────────────
   EMPLOYEE CARDS
──────────────────────────────────────────────────────────────── */
function getRiskColor(risk) {
  if (risk >= 70) return '#EF4444';
  if (risk >= 40) return '#F59E0B';
  if (risk >= 20) return '#3B82F6';
  return '#10B981';
}

function buildRiskRing(risk, color) {
  const r = 22, cx = 27, cy = 27;
  const circ = 2 * Math.PI * r;
  const offset = circ - (risk / 100) * circ;
  return `
    <div class="risk-ring-container">
      <svg class="risk-ring-svg" viewBox="0 0 54 54">
        <circle class="risk-ring-bg" cx="${cx}" cy="${cy}" r="${r}"/>
        <circle class="risk-ring-fill"
          cx="${cx}" cy="${cy}" r="${r}"
          stroke="${color}"
          stroke-dasharray="${circ.toFixed(2)}"
          stroke-dashoffset="${circ.toFixed(2)}"
          data-offset="${offset.toFixed(2)}"
          data-circ="${circ.toFixed(2)}"
        />
      </svg>
      <div class="risk-percent" style="color:${color}">${risk}%</div>
    </div>`;
}

function getCardClass(emp) {
  if (emp.isJeeva) return 'critical-card';
  if (emp.risk >= 70) return 'critical-card';
  if (emp.risk >= 40) return 'warning-card';
  return 'low-risk-card';
}

function getStatusLabel(status) {
  const map = {
    safe:     { cls: 'status-safe',     label: '● Safe' },
    warning:  { cls: 'status-warning',  label: '● Warning' },
    critical: { cls: 'status-critical', label: '● Critical' },
    locked:   { cls: 'status-locked',   label: '🔒 Locked' },
  };
  return map[status] || map.safe;
}

function renderEmployeeGrid(employees) {
  const grid = document.getElementById('employeeGrid');
  grid.innerHTML = employees.map(emp => {
    const color   = getRiskColor(emp.risk);
    const ring    = buildRiskRing(emp.risk, color);
    const st      = getStatusLabel(emp.status);
    const cc      = getCardClass(emp);
    const isLocked= emp.status === 'locked';
    /* Card quick-action overlay (appears on hover) */
    const actions = `
      <div class="card-actions">
        <button class="card-action-btn view-btn" data-action="view" data-id="${emp.id}">👁 View Details</button>
        ${isLocked
          ? `<button class="card-action-btn unblock-btn" data-action="override" data-id="${emp.id}">🔓 Override Access</button>`
          : `<button class="card-action-btn block-btn"   data-action="block"    data-id="${emp.id}">🔒 Block Account</button>`
        }
      </div>`;
    return `
      <div class="emp-card ${cc} ${isLocked ? 'blocked-card' : ''}" data-id="${emp.id}" role="button" tabindex="0"
           aria-label="Employee ${emp.name}, risk ${emp.risk}%" style="--card-accent:${color}">
        <div class="emp-avatar" style="background:${emp.color}">${emp.initials}</div>
        ${ring}
        <div class="emp-name">${emp.name}</div>
        <div class="emp-dept">${emp.dept}</div>
        <span class="emp-status ${st.cls}">${st.label}</span>
        ${actions}
      </div>`;
  }).join('');

  /* Animate rings after render */
  requestAnimationFrame(() => {
    document.querySelectorAll('.risk-ring-fill').forEach(el => {
      el.style.strokeDashoffset = el.dataset.offset;
    });
  });
}

/**
 * Attach the grid's delegated click listener ONCE at startup.
 * Using innerHTML in renderEmployeeGrid wipes child elements but
 * keeps the #employeeGrid node — so one listener handles all renders.
 */
function initEmployeeGrid() {
  const grid = document.getElementById('employeeGrid');
  grid.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (btn) {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      if (btn.dataset.action === 'view')     openModal(id);
      if (btn.dataset.action === 'block')    blockAccount(id);
      if (btn.dataset.action === 'override') overrideAccount(id);
      return;
    }
    const card = e.target.closest('.emp-card');
    if (card) openModal(parseInt(card.dataset.id));
  });
}

/* ──────────────────────────────────────────────────────────────
   BLOCK / OVERRIDE ACCOUNT ACTIONS
──────────────────────────────────────────────────────────────── */

/** Block an employee account (manual or AI-triggered) */
function blockAccount(id) {
  const emp = STATE.employees.find(e => e.id === id);
  if (!emp) return;
  if (emp.status === 'locked') {
    showToast('ℹ️', `${emp.name}'s account is already locked.`, 'info');
    return;
  }
  showConfirm({
    icon: '🔒',
    title: 'Block Account',
    message: `Are you sure you want to <strong>block ${emp.name}'s</strong> account?<br><br>This will terminate their active session, revoke VPN access, and log a signed audit entry.`,
    okClass: 'btn-confirm-block',
    okLabel: '🔒 Block Account',
    onConfirm: () => {
      emp.status = 'locked';
      emp.risk   = Math.max(emp.risk, 75);
      STATE.manuallyBlocked.add(id);

      /* Feed event */
      addFeedEvent({
        text: `🔒 <strong>${emp.name}</strong> (${emp.dept}) — account manually blocked by Security Manager`,
        sev: 'critical', badge: 'BLOCKED',
      });

      /* Refresh grid + modal */
      refreshGridAndModal(id);
      updateKPICount();
    },
  });
}

/** Override (unblock) a locked employee account */
function overrideAccount(id) {
  const emp = STATE.employees.find(e => e.id === id);
  if (!emp) return;
  if (emp.status !== 'locked') {
    showToast('ℹ️', `${emp.name}'s account is not currently locked.`, 'info');
    return;
  }
  showConfirm({
    icon: '🔓',
    title: 'Override — Restore Access',
    message: `You are about to <strong>restore access for ${emp.name}</strong>.<br><br>This action will be recorded in the quantum-signed audit log. Provide justification to your CISO within 30 minutes.`,
    okClass: 'btn-confirm-override',
    okLabel: '✅ Override & Restore',
    onConfirm: () => {
      emp.status = emp.risk >= 70 ? 'critical' : emp.risk >= 40 ? 'warning' : 'safe';
      STATE.manuallyBlocked.delete(id);

      /* Feed event */
      addFeedEvent({
        text: `🔓 <strong>${emp.name}</strong> account override — access restored by Security Manager`,
        sev: 'warning', badge: 'OVERRIDE',
      });

      refreshGridAndModal(id);
      updateKPICount();
    },
  });
}

/** Push a feed item immediately */
function addFeedEvent(item) {
  const feed = document.getElementById('activityFeed');
  const div  = document.createElement('div');
  div.innerHTML = renderFeedItem(item);
  feed.appendChild(div.firstElementChild);
  feed.scrollTop = feed.scrollHeight;
  if (item.sev === 'warning' || item.sev === 'critical') {
    STATE.alertCount++;
    document.getElementById('alertCounter').textContent = `${STATE.alertCount} ALERTS`;
  }
}

/** Refresh grid in-place + re-open modal if it's still open */
function refreshGridAndModal(id) {
  renderEmployeeGrid(STATE.employees); /* re-render full grid */
  if (STATE.currentModalId === id) openModal(id); /* refresh modal */
}

/** Recount and update KPI critical/safe cards */
function updateKPICount() {
  const safe     = STATE.employees.filter(e => e.status === 'safe').length;
  const warning  = STATE.employees.filter(e => e.status === 'warning').length;
  const critical = STATE.employees.filter(e => e.status === 'critical' || e.status === 'locked').length;
  document.querySelectorAll('.kpi-value').forEach((el, i) => {
    const map = [null, safe, warning, critical]; /* indices 1,2,3 in KPI_DATA */
    if (map[i] !== undefined && map[i] !== null) el.textContent = map[i];
  });
}

/* ──────────────────────────────────────────────────────────────
   EMPLOYEE FILTERS
──────────────────────────────────────────────────────────────── */
function initFilters() {
  const searchInput = document.getElementById('empSearch');
  const filterBtns  = document.querySelectorAll('.filter-btn');
  let activeFilter  = 'all';

  function applyFilter() {
    const q = searchInput.value.toLowerCase();
    let filtered = STATE.employees.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.dept.toLowerCase().includes(q)
    );
    if (activeFilter === 'critical') filtered = filtered.filter(e => e.risk >= 70 || e.status === 'locked');
    if (activeFilter === 'warning')  filtered = filtered.filter(e => e.risk >= 40 && e.risk < 70);
    if (activeFilter === 'blocked')  filtered = filtered.filter(e => e.status === 'locked');
    renderEmployeeGrid(filtered);
    document.getElementById('empCount').textContent = `${filtered.length} EMPLOYEES`;
  }

  searchInput.addEventListener('input', applyFilter);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      applyFilter();
    });
  });
}

/* ──────────────────────────────────────────────────────────────
   MODAL
──────────────────────────────────────────────────────────────── */
function openModal(id) {
  const emp = STATE.employees.find(e => e.id === id);
  if (!emp) return;

  const color = getRiskColor(emp.risk);
  const st    = getStatusLabel(emp.status);

  document.getElementById('modalHeader').innerHTML = `
    <div class="modal-avatar" style="background:${emp.color};border:2px solid ${color}22">${emp.initials}</div>
    <div class="modal-meta">
      <h2>${emp.name}</h2>
      <p>${emp.role} · ${emp.dept}</p>
    </div>
    <div style="margin-left:auto;text-align:right;">
      <div style="font-size:28px;font-weight:900;color:${color};font-family:var(--font-mono)">${emp.risk}%</div>
      <span class="emp-status ${st.cls}">${st.label}</span>
    </div>`;

  const details = [
    { label: 'Work Mode',   value: emp.mode },
    { label: 'Location',    value: emp.location },
    { label: 'Device',      value: emp.device },
    { label: 'Downloads',   value: emp.downloads.toLocaleString() },
    { label: 'Status',      value: emp.status.toUpperCase() },
    { label: 'Employee ID', value: `QS-${String(emp.id).padStart(4,'0')}` },
  ];
  document.getElementById('modalDetails').innerHTML = details.map(d => `
    <div class="detail-item">
      <div class="detail-label">${d.label}</div>
      <div class="detail-value">${d.value}</div>
    </div>`).join('');

  const events = emp.isJeeva ? [
    { dot: '#3B82F6', text: 'Logged in via VPN from known device', time: '08:28' },
    { dot: '#3B82F6', text: 'Accessed HR portal and compliance reports', time: '08:30' },
    { dot: '#F59E0B', text: 'Queried customer_records DB — 5,247 rows exported', time: '09:10' },
    { dot: '#F59E0B', text: 'USB device (SanDisk 64GB) connected', time: '09:12' },
    { dot: '#EF4444', text: 'External upload attempt to 104.21.x.x blocked', time: '09:13' },
    { dot: '#EF4444', text: 'AI risk score escalated to 98% — CRITICAL', time: '09:14' },
    { dot: '#EF4444', text: 'Account locked · Session terminated · VPN revoked', time: '09:14' },
    { dot: '#10B981', text: 'Quantum digital signature generated on audit log', time: '09:15' },
  ] : [
    { dot: '#3B82F6', text: `${emp.name} logged in from ${emp.location}`, time: '08:30' },
    { dot: '#10B981', text: 'Standard work session — No anomalies detected', time: '09:00' },
    { dot: '#10B981', text: `${emp.downloads} records accessed within normal threshold`, time: '10:15' },
  ];

  const isLocked = emp.status === 'locked';

  document.getElementById('modalTimeline').innerHTML = `
    <h4>🕐 Activity Timeline</h4>
    ${events.map(ev => `
      <div class="modal-event">
        <div class="modal-event-dot" style="background:${ev.dot}"></div>
        <div>
          <div class="modal-event-text">${ev.text}</div>
          <div class="modal-event-time">${ev.time}</div>
        </div>
      </div>`).join('')}

    <!-- ── Action Bar ── -->
    <div class="modal-action-bar">
      ${isLocked
        ? `<button class="modal-action-btn btn-override" id="modalOverrideBtn" aria-label="Override account for ${emp.name}">
             🔓 Override &amp; Restore Access
           </button>`
        : `<button class="modal-action-btn btn-block" id="modalBlockBtn" aria-label="Block account for ${emp.name}">
             🔒 Block Account
           </button>`
      }
      <button class="modal-action-btn btn-audit" id="modalAuditBtn" aria-label="View audit log for ${emp.name}">
        📋 View Audit Log
      </button>
    </div>`;

  /* Wire up modal action buttons */
  const blockBtn    = document.getElementById('modalBlockBtn');
  const overrideBtn = document.getElementById('modalOverrideBtn');
  const auditBtn    = document.getElementById('modalAuditBtn');

  if (blockBtn)    blockBtn.addEventListener('click',    () => blockAccount(emp.id));
  if (overrideBtn) overrideBtn.addEventListener('click', () => overrideAccount(emp.id));
  if (auditBtn)    auditBtn.addEventListener('click', () => {
    showToast('📋', `Audit log for ${emp.name} — ${emp.downloads.toLocaleString()} accesses logged. Quantum signature: VERIFIED.`, 'info', 6000);
  });

  STATE.currentModalId = emp.id;
  document.getElementById('employeeModal').classList.add('open');
  document.getElementById('employeeModal').focus();
}

function closeModal() {
  document.getElementById('employeeModal').classList.remove('open');
}

function initModal() {
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('employeeModal').addEventListener('click', e => {
    if (e.target === document.getElementById('employeeModal')) closeModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

/* ──────────────────────────────────────────────────────────────
   ACTIVITY FEED
──────────────────────────────────────────────────────────────── */
const SEED_FEED = [
  { time: '08:28', text: '<strong>Jeeva</strong> authenticated via VPN', sev: 'info',     badge: 'AUTH' },
  { time: '08:30', text: '<strong>Ravi</strong> logged in from Chennai HQ', sev: 'normal', badge: 'LOGIN' },
  { time: '08:35', text: '<strong>Priya</strong> opened HR Portal', sev: 'normal',         badge: 'ACCESS' },
  { time: '08:42', text: '<strong>Arjun</strong> accessed compliance reports', sev: 'info', badge: 'READ' },
  { time: '09:02', text: '<strong>Sneha</strong> joined daily standup call', sev: 'normal', badge: 'COMM' },
  { time: '09:10', text: '<strong>Jeeva</strong> downloaded 5,247 customer records', sev: 'warning', badge: 'EXFIL' },
  { time: '09:12', text: 'USB device connected on <strong>Jeeva\'s</strong> machine', sev: 'warning', badge: 'USB' },
  { time: '09:13', text: 'External upload attempt detected — <strong>BLOCKED</strong>', sev: 'critical', badge: 'ALERT' },
  { time: '09:14', text: '<strong>Jeeva\'s</strong> account locked — Risk: 98%', sev: 'critical', badge: 'LOCKED' },
  { time: '09:14', text: 'Security team notified — Incident #QS-2024-001', sev: 'critical', badge: 'INCIDENT' },
  { time: '09:15', text: 'Quantum digital signature applied to audit log', sev: 'info', badge: 'QUANTUM' },
  { time: '09:20', text: '<strong>Vikram</strong> accessed network dashboard', sev: 'normal', badge: 'ACCESS' },
  { time: '09:30', text: '<strong>Anjali</strong> completed security training', sev: 'normal', badge: 'TRAINING' },
];

const LIVE_FEED_POOL = [
  { text: '<strong>Karthik</strong> accessed finance module', sev: 'info', badge: 'ACCESS' },
  { text: '<strong>Meena</strong> ran quarterly compliance report', sev: 'normal', badge: 'REPORT' },
  { text: 'Firewall rule updated — Port 8443 restricted', sev: 'info', badge: 'FIREWALL' },
  { text: 'Failed login attempt from unknown IP — <strong>BLOCKED</strong>', sev: 'warning', badge: 'BLOCK' },
  { text: '<strong>Deepak</strong> exported 45 records — within threshold', sev: 'normal', badge: 'EXPORT' },
  { text: 'AI threat scan completed — 1 critical, 3 warnings', sev: 'warning', badge: 'SCAN' },
  { text: '<strong>Lakshmi</strong> remotely connected via VPN', sev: 'info', badge: 'VPN' },
  { text: 'Quantum key rotation completed successfully', sev: 'normal', badge: 'QUANTUM' },
  { text: 'Suspicious API call pattern detected — investigating', sev: 'warning', badge: 'API' },
  { text: '<strong>Nikhil</strong> updated system patch KB5034765', sev: 'normal', badge: 'PATCH' },
];

function renderFeedItem(item) {
  const now = new Date();
  const time = item.time || `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  return `
    <div class="feed-item">
      <div class="feed-dot dot-${item.sev}"></div>
      <div class="feed-body">
        <div class="feed-time">${time}</div>
        <div class="feed-text">${item.text}</div>
      </div>
      <span class="feed-badge sev-${item.sev}">${item.badge}</span>
    </div>`;
}

function initActivityFeed() {
  const feed = document.getElementById('activityFeed');
  feed.innerHTML = SEED_FEED.map(renderFeedItem).join('');
  feed.scrollTop = feed.scrollHeight;

  /* Add live items periodically */
  let poolIdx = 0;
  STATE.feedInterval = setInterval(() => {
    const item = LIVE_FEED_POOL[poolIdx % LIVE_FEED_POOL.length];
    poolIdx++;
    const div = document.createElement('div');
    div.innerHTML = renderFeedItem(item);
    feed.appendChild(div.firstElementChild);
    feed.scrollTop = feed.scrollHeight;

    /* Cap at 80 items */
    while (feed.children.length > 80) feed.removeChild(feed.firstChild);

    /* Update alert counter */
    if (item.sev === 'warning' || item.sev === 'critical') {
      STATE.alertCount++;
      document.getElementById('alertCounter').textContent = `${STATE.alertCount} ALERTS`;
    }
  }, 4500);
}

/* ──────────────────────────────────────────────────────────────
   THREAT TIMELINE
──────────────────────────────────────────────────────────────── */
const TIMELINE_STEPS = [
  { icon: '🔐', label: 'Login',          color: '#3B82F6', active: false },
  { icon: '🗄️',  label: 'DB Access',     color: '#06B6D4', active: false },
  { icon: '⬇️',  label: 'Mass Download', color: '#F59E0B', active: true  },
  { icon: '🔌', label: 'USB Connected',  color: '#F59E0B', active: true  },
  { icon: '📤', label: 'Ext. Upload',    color: '#EF4444', active: true  },
  { icon: '🤖', label: 'AI Detection',   color: '#8B5CF6', active: true  },
  { icon: '💀', label: 'Risk Score 98%', color: '#EF4444', active: true  },
  { icon: '🔒', label: 'Acct Locked',    color: '#EF4444', active: true  },
  { icon: '⚛️',  label: 'Quantum Sig.',  color: '#10B981', active: true  },
];

function renderTimeline() {
  const track = document.getElementById('threatTimeline');
  track.innerHTML = TIMELINE_STEPS.map((s, i) => `
    <div class="timeline-step">
      <div class="timeline-node ${s.active ? 'active' : ''}">
        <div class="timeline-icon" style="border-color:${s.color};background:${s.color}18;color:${s.color}">${s.icon}</div>
        <div class="timeline-label" style="color:${s.active ? s.color : 'var(--text-muted)'}">${s.label}</div>
      </div>
      ${i < TIMELINE_STEPS.length - 1 ? `<div class="timeline-connector" style="background:${s.color}30"></div>` : ''}
    </div>`).join('');
}

/* ──────────────────────────────────────────────────────────────
   QUANTUM SECURITY CARDS
──────────────────────────────────────────────────────────────── */
const QUANTUM_DATA = [
  {
    icon: '🔑', name: 'CRYSTALS-Kyber',
    purpose: 'Quantum-Resistant Key Exchange',
    status: 'Protected', statusCls: 'status-safe',
    statusStyle: 'background:rgba(16,185,129,0.12);color:#10B981;border:1px solid rgba(16,185,129,0.3)',
    iconBg: 'rgba(139,92,246,0.15)',
  },
  {
    icon: '✍️', name: 'CRYSTALS-Dilithium',
    purpose: 'Digital Signature Verification',
    status: 'Verified', statusCls: '',
    statusStyle: 'background:rgba(59,130,246,0.12);color:#3B82F6;border:1px solid rgba(59,130,246,0.3)',
    iconBg: 'rgba(6,182,212,0.15)',
  },
  {
    icon: '🔐', name: 'AES-256-GCM',
    purpose: 'Database Encryption at Rest',
    status: 'Encrypted', statusCls: '',
    statusStyle: 'background:rgba(16,185,129,0.12);color:#10B981;border:1px solid rgba(16,185,129,0.3)',
    iconBg: 'rgba(16,185,129,0.15)',
  },
];

function renderQuantumCards() {
  document.getElementById('quantumCards').innerHTML = QUANTUM_DATA.map(q => `
    <div class="quantum-card">
      <div class="quantum-icon" style="background:${q.iconBg}">${q.icon}</div>
      <div class="quantum-info">
        <div class="quantum-name">${q.name}</div>
        <div class="quantum-purpose">${q.purpose}</div>
      </div>
      <div class="quantum-status" style="${q.statusStyle}">${q.status}</div>
    </div>`).join('');
}

/* ──────────────────────────────────────────────────────────────
   INCIDENTS TABLE
──────────────────────────────────────────────────────────────── */
const INCIDENT_DATA = [
  { name: 'Jeeva Kumar',    dept: 'Database',    risk: 98,  status: 'Account Locked', time: '09:14', critical: true },
  { name: 'Ananya Bose',    dept: 'Finance',     risk: 72,  status: 'Under Review',   time: '08:55', critical: false },
  { name: 'Mohan Lal',      dept: 'IT Security', risk: 65,  status: 'Monitoring',     time: '09:05', critical: false },
  { name: 'Dinesh Murthy',  dept: 'Operations',  risk: 58,  status: 'Warning Issued', time: '08:40', critical: false },
  { name: 'Farida Sheikh',  dept: 'HR',          risk: 45,  status: 'Flagged',        time: '08:20', critical: false },
  { name: 'Balaji Raman',   dept: 'Network',     risk: 38,  status: 'Monitoring',     time: '07:55', critical: false },
  { name: 'Geeta Shah',     dept: 'Compliance',  risk: 22,  status: 'Low Risk',       time: '08:10', critical: false },
];

function getRiskPillStyle(risk) {
  if (risk >= 70) return 'background:rgba(239,68,68,0.15);color:#EF4444;';
  if (risk >= 40) return 'background:rgba(245,158,11,0.15);color:#F59E0B;';
  return 'background:rgba(16,185,129,0.15);color:#10B981;';
}

function renderIncidentsTable() {
  document.getElementById('incidentsBody').innerHTML = INCIDENT_DATA.map(inc => `
    <tr class="${inc.critical ? 'critical-row' : ''}">
      <td>
        <span style="font-weight:600;color:${inc.critical ? 'var(--red)' : 'var(--text-primary)'}">
          ${inc.critical ? '🚨 ' : ''}${inc.name}
        </span>
      </td>
      <td>${inc.dept}</td>
      <td><span class="risk-pill" style="${getRiskPillStyle(inc.risk)}">${inc.risk}%</span></td>
      <td>
        <span class="emp-status ${inc.risk >= 70 ? 'status-critical' : inc.risk >= 40 ? 'status-warning' : 'status-safe'}">
          ${inc.status}
        </span>
      </td>
      <td style="font-family:var(--font-mono);font-size:11px">${inc.time}</td>
      <td>
        <button class="action-btn view" onclick="openModal(${STATE.employees.findIndex(e=>e.name===inc.name)+1})" aria-label="View ${inc.name} details">
          View
        </button>
      </td>
    </tr>`).join('');
}

/* ──────────────────────────────────────────────────────────────
   CHARTS
──────────────────────────────────────────────────────────────── */
const CHART_DEFAULTS = {
  color:  '#94A3B8',
  grid:   'rgba(255,255,255,0.04)',
  font:   'Inter',
};

function globalChartDefaults() {
  Chart.defaults.color           = CHART_DEFAULTS.color;
  Chart.defaults.font.family     = CHART_DEFAULTS.font;
  Chart.defaults.font.size       = 11;
  Chart.defaults.plugins.legend.labels.color = CHART_DEFAULTS.color;
  Chart.defaults.plugins.legend.labels.boxWidth = 10;
  Chart.defaults.plugins.legend.labels.padding = 14;
}

function initDonutChart() {
  STATE.charts.donut = new Chart(document.getElementById('donutChart'), {
    type: 'doughnut',
    data: {
      labels: ['Safe (33)', 'Warning (3)', 'Critical (4)'],
      datasets: [{
        data: [33, 3, 4],
        backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(245,158,11,0.8)', 'rgba(239,68,68,0.8)'],
        borderColor:     ['#10B981', '#F59E0B', '#EF4444'],
        borderWidth: 2,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { position: 'bottom' },
        tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw} employees` } },
      },
    },
  });
}

function initLineChart() {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  STATE.charts.line = new Chart(document.getElementById('lineChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Normal Activity',
          data: [320, 340, 310, 360, 380, 290, 250],
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59,130,246,0.08)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#3B82F6',
          pointRadius: 4,
        },
        {
          label: 'Anomalies',
          data: [2, 1, 3, 1, 4, 1, 8],
          borderColor: '#EF4444',
          backgroundColor: 'rgba(239,68,68,0.08)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#EF4444',
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: CHART_DEFAULTS.grid } },
        y: { grid: { color: CHART_DEFAULTS.grid } },
      },
      plugins: { legend: { position: 'bottom' } },
    },
  });
}

function initBarChart() {
  STATE.charts.bar = new Chart(document.getElementById('barChart'), {
    type: 'bar',
    data: {
      labels: ['Database', 'IT Sec', 'HR', 'Finance', 'Ops', 'Network'],
      datasets: [{
        label: 'Avg Risk %',
        data: [68, 32, 28, 41, 25, 30],
        backgroundColor: [
          'rgba(239,68,68,0.7)', 'rgba(59,130,246,0.7)', 'rgba(16,185,129,0.7)',
          'rgba(245,158,11,0.7)', 'rgba(6,182,212,0.7)', 'rgba(139,92,246,0.7)',
        ],
        borderColor: ['#EF4444','#3B82F6','#10B981','#F59E0B','#06B6D4','#8B5CF6'],
        borderWidth: 1,
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: CHART_DEFAULTS.grid } },
        y: { grid: { color: CHART_DEFAULTS.grid }, max: 100 },
      },
      plugins: { legend: { display: false } },
    },
  });
}

function initAreaChart() {
  const labels = ['00:00','03:00','06:00','09:00','09:10','09:12','09:14','12:00','15:00','18:00','21:00'];
  STATE.charts.area = new Chart(document.getElementById('areaChart'), {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Threat Level',
        data: [5, 3, 4, 8, 45, 72, 98, 12, 8, 6, 4],
        borderColor: '#EF4444',
        backgroundColor: (ctx) => {
          const c = ctx.chart.ctx;
          const g = c.createLinearGradient(0, 0, 0, 200);
          g.addColorStop(0, 'rgba(239,68,68,0.35)');
          g.addColorStop(1, 'rgba(239,68,68,0.01)');
          return g;
        },
        fill: true,
        tension: 0.4,
        pointBackgroundColor: (ctx) => {
          const val = ctx.parsed?.y;
          if (val >= 70) return '#EF4444';
          if (val >= 40) return '#F59E0B';
          return '#3B82F6';
        },
        pointRadius: 5,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: CHART_DEFAULTS.grid } },
        y: { grid: { color: CHART_DEFAULTS.grid }, max: 100, min: 0 },
      },
      plugins: { legend: { display: false } },
    },
  });
}

function initCharts() {
  globalChartDefaults();
  initDonutChart();
  initLineChart();
  initBarChart();
  initAreaChart();
}

/* ──────────────────────────────────────────────────────────────
   JEEVA RISK PROGRESSION
──────────────────────────────────────────────────────────────── */
function animateJeevaRisk() {
  const stages = STATE.jeevaRiskValues;
  let stage = 0;

  const advance = () => {
    if (stage >= stages.length - 1) return; /* stays at 98 */
    stage++;
    const risk  = stages[stage];
    const color = getRiskColor(risk);

    /* Update card */
    const card = document.querySelector('[data-id="3"]');
    if (card) {
      const ringFill = card.querySelector('.risk-ring-fill');
      const ringPct  = card.querySelector('.risk-percent');
      if (ringFill && ringPct) {
        const circ   = parseFloat(ringFill.dataset.circ);
        const offset = circ - (risk / 100) * circ;
        ringFill.style.strokeDashoffset = offset;
        ringFill.setAttribute('stroke', color);
        ringPct.textContent = `${risk}%`;
        ringPct.style.color = color;
      }
      if (risk >= 70) { card.classList.add('critical-card'); card.classList.remove('warning-card'); }
      else if (risk >= 40) { card.classList.add('warning-card'); card.classList.remove('critical-card'); }
    }

    /* Update AI panel */
    document.getElementById('aiRiskScore').textContent = `${risk}%`;

    /* Feed event */
    const feed = document.getElementById('activityFeed');
    const msgs = [
      null,
      { text: '<strong>Jeeva</strong> accessed customer_records database', sev: 'info', badge: 'ACCESS' },
      { text: '<strong>Jeeva</strong> queried 1,800 records — above normal', sev: 'warning', badge: 'ANOMALY' },
      { text: '<strong>Jeeva</strong> bulk-exported 3,500 records — risk elevated!', sev: 'warning', badge: 'EXFIL' },
      { text: '<strong>Jeeva</strong> exported 5,247 records — USB & upload detected!', sev: 'critical', badge: 'CRITICAL' },
    ];
    if (msgs[stage]) {
      const div = document.createElement('div');
      div.innerHTML = renderFeedItem(msgs[stage]);
      feed.appendChild(div.firstElementChild);
      feed.scrollTop = feed.scrollHeight;
    }

    if (stage < stages.length - 1) {
      setTimeout(advance, 6000);
    }
  };

  /* Start after 8s */
  setTimeout(advance, 8000);
}

/* ──────────────────────────────────────────────────────────────
   AI CHATBOX
──────────────────────────────────────────────────────────────── */
const AI_RESPONSES = {
  jeeva:     '🚨 Jeeva Kumar (DB Admin) has a risk score of 98%. He downloaded 5,247 customer records today vs his normal 250. A USB device was connected and an external upload was blocked. His account has been locked and incident #QS-2024-001 is open.',
  risk:      '📊 Current security posture: 33 employees SAFE, 3 WARNING, 4 CRITICAL. Average risk is 28%. Recommend immediate review of the 4 critical employees.',
  download:  '⬇️ Jeeva\'s download volume was 20× above baseline. Threshold is 500 records/day. 5,247 records were exported between 09:10–09:12. The data was destined for an external USB and then an upload attempt was made to 104.21.x.x.',
  usb:       '🔌 A SanDisk 64GB USB device (unregistered) was connected to Jeeva\'s endpoint at 09:12. DLP policy blocked write to unauthorized storage. Device has been flagged for forensic analysis.',
  quantum:   '⚛️ Quantum-safe algorithms active: CRYSTALS-Kyber for key exchange, CRYSTALS-Dilithium for digital signatures. All audit logs are signed using Dilithium. AES-256-GCM encrypts data at rest. Post-quantum security is fully operational.',
  status:    '✅ All quantum security systems are operational. 3 encrypted channels active. 0 decryption failures. Last key rotation: 2 hours ago. Audit integrity: VERIFIED.',
  lock:      '🔒 Jeeva\'s account was locked at 09:14:33 IST. Session terminated, VPN certificate revoked, active DB connections closed. Security incident report auto-generated and sent to CISO.',
  default:   '🤖 I\'m analyzing your query... Based on current threat intelligence, no additional concerns beyond the active Jeeva Kumar incident. Monitor the activity feed for real-time updates. Type "jeeva", "risk", "quantum", or "status" for specific reports.',
};

function getAIResponse(query) {
  const q = query.toLowerCase();
  if (q.includes('jeeva') || q.includes('threat') || q.includes('incident')) return AI_RESPONSES.jeeva;
  if (q.includes('risk') || q.includes('score') || q.includes('danger'))     return AI_RESPONSES.risk;
  if (q.includes('download') || q.includes('record') || q.includes('data'))  return AI_RESPONSES.download;
  if (q.includes('usb') || q.includes('device') || q.includes('upload'))     return AI_RESPONSES.usb;
  if (q.includes('quantum') || q.includes('kyber') || q.includes('dilith'))  return AI_RESPONSES.quantum;
  if (q.includes('status') || q.includes('health') || q.includes('system'))  return AI_RESPONSES.status;
  if (q.includes('lock') || q.includes('terminat') || q.includes('block'))   return AI_RESPONSES.lock;
  return AI_RESPONSES.default;
}

function appendChatMsg(text, role) {
  const msgs = document.getElementById('chatMessages');
  const div  = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.innerHTML = `<div class="chat-bubble">${text}</div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function initChatbox() {
  const input  = document.getElementById('chatInput');
  const sendBtn= document.getElementById('chatSend');

  const send = () => {
    const q = input.value.trim();
    if (!q) return;
    appendChatMsg(q, 'user');
    input.value = '';
    /* Typing indicator */
    const typing = document.createElement('div');
    typing.className = 'chat-msg ai';
    typing.innerHTML = '<div class="chat-bubble" style="opacity:0.6">⌛ Analyzing…</div>';
    document.getElementById('chatMessages').appendChild(typing);
    setTimeout(() => {
      typing.remove();
      appendChatMsg(getAIResponse(q), 'ai');
    }, 900);
  };

  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
}

/* ──────────────────────────────────────────────────────────────
   FILE UPLOAD (SheetJS / CSV)
──────────────────────────────────────────────────────────────── */
function initUpload() {
  const area       = document.getElementById('uploadArea');
  const fileInput  = document.getElementById('fileInput');
  const statusEl   = document.getElementById('uploadStatus');

  /* Drag events */
  area.addEventListener('dragover',  e => { e.preventDefault(); area.classList.add('drag-over'); });
  area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
  area.addEventListener('drop', e => {
    e.preventDefault();
    area.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  });

  area.addEventListener('click', () => fileInput.click());
  area.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') fileInput.click(); });
  fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) processFile(file);
  });

  function processFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['xlsx','xls','csv'].includes(ext)) {
      statusEl.textContent = '❌ Unsupported file type. Please upload .xlsx, .xls, or .csv';
      statusEl.style.color = 'var(--red)';
      return;
    }
    statusEl.textContent = '⌛ Processing ' + file.name + '…';
    statusEl.style.color = 'var(--blue)';

    const reader = new FileReader();
    reader.onload = evt => {
      try {
        let rows = [];
        if (ext === 'csv') {
          const text = evt.target.result;
          const lines = text.trim().split('\n');
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g,'_'));
          rows = lines.slice(1).map(line => {
            const vals = line.split(',');
            const obj = {};
            headers.forEach((h, i) => obj[h] = (vals[i] || '').trim());
            return obj;
          });
        } else {
          const wb   = XLSX.read(evt.target.result, { type: 'binary' });
          const ws   = wb.Sheets[wb.SheetNames[0]];
          rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
          rows = rows.map(r => {
            const norm = {};
            Object.keys(r).forEach(k => norm[k.toLowerCase().replace(/\s+/g,'_')] = r[k]);
            return norm;
          });
        }

        if (!rows.length) {
          statusEl.textContent = '⚠️ File is empty or unreadable.';
          statusEl.style.color = 'var(--orange)';
          return;
        }

        /* Map rows to employee format */
        const imported = rows.map((row, i) => {
          const name   = row['name'] || row['employee_name'] || row['full_name'] || `Employee ${i+1}`;
          const dept   = row['department'] || row['dept'] || DEPARTMENTS[i % DEPARTMENTS.length];
          const role   = row['role'] || row['job_title'] || row['position'] || 'Staff';
          const risk   = Math.min(100, Math.max(0, parseInt(row['risk'] || row['risk_score'] || row['riskscore'] || Math.floor(Math.random()*60)+5)));
          const mode   = row['mode'] || row['work_mode'] || MODES[i % MODES.length];
          const status = risk >= 70 ? 'critical' : risk >= 40 ? 'warning' : 'safe';
          return {
            id:       i + 1,
            name,
            initials: name.split(' ').map(n=>n[0]).join('').slice(0,2),
            dept,
            role,
            risk,
            status,
            mode,
            device:   row['device'] || DEVICES[i % DEVICES.length],
            location: row['location'] || LOCATIONS[i % LOCATIONS.length],
            downloads:parseInt(row['downloads'] || row['download_count'] || Math.floor(Math.random()*300)+10),
            color:    AVATAR_COLORS[i % AVATAR_COLORS.length],
            isJeeva:  false,
          };
        });

        STATE.employees = imported;
        renderEmployeeGrid(imported);
        document.getElementById('empCount').textContent = `${imported.length} EMPLOYEES`;
        statusEl.textContent = `✅ Successfully imported ${imported.length} employees from "${file.name}"`;
        statusEl.style.color = 'var(--emerald)';

        /* Update charts */
        const safe     = imported.filter(e => e.risk < 40).length;
        const warning  = imported.filter(e => e.risk >= 40 && e.risk < 70).length;
        const critical = imported.filter(e => e.risk >= 70).length;
        STATE.charts.donut.data.datasets[0].data = [safe, warning, critical];
        STATE.charts.donut.data.labels = [`Safe (${safe})`, `Warning (${warning})`, `Critical (${critical})`];
        STATE.charts.donut.update();

      } catch (err) {
        console.error(err);
        statusEl.textContent = '❌ Error reading file: ' + err.message;
        statusEl.style.color = 'var(--red)';
      }
    };

    if (ext === 'csv') {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  }
}

/* ──────────────────────────────────────────────────────────────
   MAIN INIT
──────────────────────────────────────────────────────────────── */
function init() {
  startClock();
  STATE.employees = generateEmployees();

  renderKPIs();
  renderEmployeeGrid(STATE.employees);
  initEmployeeGrid();   /* attach click listener ONCE after first render */
  initFilters();
  initModal();
  initActivityFeed();
  renderTimeline();
  renderQuantumCards();
  renderIncidentsTable();
  initCharts();
  initChatbox();
  initUpload();
  animateJeevaRisk();
}
