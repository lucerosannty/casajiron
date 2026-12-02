/* ==========================================================
   CASA JIRÓN · Plataforma de Autogestión Cultural
   Prototipo académico interactivo (sin backend ni base de datos)
   Estado centralizado en JS + persistencia opcional en localStorage
   ========================================================== */
(() => {
'use strict';

/* ----------------------------------------------------------
   1. CONSTANTES
   ---------------------------------------------------------- */
const STORE_KEY = 'casaJiron.prototipo.v1';

const AREAS = [
  { id: 'barra',  name: 'Barra',  color: 'var(--pink)',   icon: 'wine' },
  { id: 'sonido', name: 'Sonido', color: 'var(--cyan)',   icon: 'speaker' },
  { id: 'luces',  name: 'Luces',  color: 'var(--yellow)', icon: 'sun' },
  { id: 'puerta', name: 'Puerta', color: 'var(--green)',  icon: 'door' },
];
const AREA = Object.fromEntries(AREAS.map(a => [a.id, a]));
const EVENT_TYPES = ['Música', 'Feria', 'Exposición', 'Teatro', 'Taller', 'Encuentro', 'Festival', 'Otro'];

const DEMO_IDS = ['m1', 'm2', 'm3', 'm4', 'm5']; // Luz, Martina, Tomás, Camila, Julián

const ROUTES = [
  { id: 'inicio',     label: 'Inicio',                  icon: 'home' },
  { id: 'calendario', label: 'Calendario',              icon: 'calendar' },
  { id: 'eventos',    label: 'Eventos',                 icon: 'ticket' },
  { id: 'mis-turnos', label: 'Mis turnos',              icon: 'userCheck' },
  { id: 'cobertura',  label: 'Cobertura',               icon: 'chart' },
  { id: 'inventario', label: 'Inventario',              icon: 'box' },
  { id: 'asistencia', label: 'Asistencia',              icon: 'clipboard' },
  { id: 'reservas',   label: 'Reservas',                icon: 'inbox' },
  { id: 'problema',   label: '¿Qué problema resolvemos?', short: 'Antes vs. Después', icon: 'help' },
];
const MORE_ROUTES = ['eventos', 'inventario', 'asistencia', 'reservas', 'problema'];

/* ----------------------------------------------------------
   2. ICONOS (SVG inline, estilo línea)
   ---------------------------------------------------------- */
const P = {
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  ticket: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M16 11l2 2 4-4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14l2 2 4-4"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
  left: '<path d="M15 18l-6-6 6-6"/>',
  right: '<path d="M9 18l6-6-6-6"/>',
  wine: '<path d="M8 22h8M12 11v11M5 3h14l-1 7a6 6 0 0 1-12 0z"/>',
  speaker: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  door: '<path d="M3 21h18M6 21V3h12v18M14 12h.01"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  zap: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ----------------------------------------------------------
   3. UTILIDADES
   ---------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pad = n => String(n).padStart(2, '0');
const toISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayISO = () => toISO(new Date());
const fmtLong = s => cap(fromISO(s).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }));
const fmtShort = s => cap(fromISO(s).toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''));
const fmtMonth = (y, m) => cap(new Date(y, m, 1).toLocaleDateString('es-AR', { month: 'long' })) + ' ' + y;
const plural = (n, a, b) => (n === 1 ? a : b);
const clone = o => JSON.parse(JSON.stringify(o));
const AV_COLORS = ['#00D9F5', '#F72585', '#24D6A0', '#FFBE3D'];
const initials = name => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const avatar = (m, cls = '') => `<span class="avatar ${cls}" style="--av:${AV_COLORS[(parseInt(m.id.slice(1), 10) || 0) % 4]}">${esc(initials(m.name))}</span>`;

/* ----------------------------------------------------------
   4. DATOS INICIALES (ficticios)
   ---------------------------------------------------------- */
const FIRST_NAMES = ['Agustina Ferrari', 'Bruno Salinas', 'Carla Domínguez', 'Diego Paredes', 'Eugenia Ledesma', 'Facundo Roldán', 'Gabriela Sosa', 'Hernán Cabrera', 'Inés Quiroga', 'Joaquín Medina', 'Karina Villalba', 'Lautaro Benítez', 'Milagros Ocampo', 'Nicolás Aguirre', 'Oriana Peralta', 'Pablo Ibarra', 'Rocío Escobar', 'Sebastián Luna', 'Tamara Giménez', 'Uriel Maldonado', 'Valentina Correa', 'Walter Acosta', 'Ximena Robles', 'Yamila Cardozo', 'Zaira Montenegro', 'Alan Figueroa', 'Brenda Navarro', 'Cristian Vega', 'Daniela Ríos', 'Emiliano Cruz', 'Florencia Barrios', 'Gonzalo Suárez', 'Helena Pizarro', 'Iván Moreyra', 'Jazmín Toledo', 'Kevin Arce', 'Lucía Funes', 'Matías Bravo', 'Noelia Duarte', 'Octavio Lara', 'Paula Mansilla', 'Ramiro Gallo', 'Sofía Campos', 'Thiago Molina', 'Victoria Sandoval'];
const OTHER_ROLES = ['Barra', 'Sonido', 'Luces', 'Puerta', 'Administración', 'Barra', 'Puerta', 'Luces', 'Sonido'];

function makeMembers() {
  const base = [
    { id: 'm1', name: 'Luz', role: 'Coordinación', demo: true },
    { id: 'm2', name: 'Martina', role: 'Barra', demo: true },
    { id: 'm3', name: 'Tomás', role: 'Sonido', demo: true },
    { id: 'm4', name: 'Camila', role: 'Luces', demo: true },
    { id: 'm5', name: 'Julián', role: 'Puerta', demo: true },
  ];
  FIRST_NAMES.forEach((n, i) => base.push({ id: 'm' + (i + 6), name: n, role: OTHER_ROLES[i % OTHER_ROLES.length] }));
  return base;
}

function buildSeed() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = off => { const d = new Date(today); d.setDate(d.getDate() + off); return toISO(d); };
  const members = makeMembers();
  const pool = members.filter(m => !DEMO_IDS.includes(m.id)).map(m => m.id);
  let p = 0;
  const n = k => Array.from({ length: k }, () => pool[p++ % pool.length]);

  let seq = 0;
  const ev = (off, time, title, type, desc, caps, ppl) => {
    const slots = {};
    AREAS.forEach(a => { slots[a.id] = { cap: caps[a.id] || 0, people: ppl[a.id] || [] }; });
    return { id: 'e' + (++seq), title, date: iso(off), time, type, desc, slots };
  };

  // Offsets elegidos para quedar siempre "próximos" respecto del día en que se carga la demo.
  const events = [
    ev(3, '21:00', 'Ciclo de Música Independiente', 'Música',
      'Noche de bandas locales en el patio de Casa Jirón. Entrada libre y gratuita. Se necesita refuerzo en sonido, luces y puerta.',
      { barra: 2, sonido: 1, luces: 1, puerta: 2 }, { barra: n(2), puerta: n(1) }),
    ev(9, '22:00', 'Noche de Bandas Emergentes', 'Música',
      'Cuatro bandas emergentes de La Plata comparten escenario. Hay que armar la barra con tiempo y cubrir la puerta desde las 21:30.',
      { barra: 3, sonido: 1, luces: 2, puerta: 2 }, { barra: n(1), luces: n(1) }),
    ev(17, '16:00', 'Festival Cultural Autogestivo', 'Festival',
      'Jornada larga con música, ferias y propuestas del colectivo. Se necesitan más manos para sonido, luces y barra.',
      { barra: 4, sonido: 2, luces: 1, puerta: 2 }, { barra: n(3), sonido: n(1), puerta: n(2) }),
    ev(4, '15:00', 'Feria de Arte y Diseño', 'Feria',
      'Feria con puestos de artistas, diseñadores y editoriales independientes de la región.',
      { barra: 2, sonido: 1, luces: 1, puerta: 2 }, { barra: ['m2', ...n(1)], sonido: n(1), luces: n(1), puerta: n(2) }),
    ev(7, '19:00', 'Exposición de Artes Visuales', 'Exposición',
      'Inauguración de muestra colectiva de pintura, grabado y fotografía. Brindis de apertura.',
      { barra: 1, sonido: 1, luces: 1, puerta: 1 }, { barra: n(1), sonido: ['m3'], luces: n(1), puerta: n(1) }),
    ev(11, '18:00', 'Encuentro de Artistas Platenses', 'Encuentro',
      'Tarde de intercambio entre artistas de distintas disciplinas, con presentaciones breves y música en vivo.',
      { barra: 2, sonido: 1, luces: 2, puerta: 1 }, { barra: n(2), sonido: n(1), luces: ['m4', ...n(1)], puerta: n(1) }),
    ev(14, '18:30', 'Taller de Producción Musical', 'Taller',
      'Taller abierto sobre grabación casera y mezcla básica. Cupos reducidos, no requiere luces.',
      { barra: 1, sonido: 1, puerta: 1 }, { barra: n(1), sonido: n(1), puerta: ['m5'] }),
    ev(20, '20:00', 'Jornada de Teatro Independiente', 'Teatro',
      'Tres obras cortas de compañías independientes. Puesta de luces especial y control de sala.',
      { barra: 2, sonido: 1, luces: 2, puerta: 1 }, { barra: n(2), sonido: n(1), luces: n(2), puerta: ['m1'] }),
  ];

  const inventory = [
    { id: 'p1', name: 'Agua mineral', qty: 48, unit: 'botellas', min: 24 },
    { id: 'p2', name: 'Gaseosas', qty: 36, unit: 'botellas', min: 24 },
    { id: 'p3', name: 'Cerveza', qty: 20, unit: 'latas', min: 48 },
    { id: 'p4', name: 'Vasos descartables', qty: 160, unit: 'unidades', min: 100 },
    { id: 'p5', name: 'Snacks', qty: 9, unit: 'paquetes', min: 15 },
    { id: 'p6', name: 'Hielo', qty: 3, unit: 'bolsas', min: 6 },
    { id: 'p7', name: 'Fernet', qty: 6, unit: 'botellas', min: 4 },
    { id: 'p8', name: 'Servilletas', qty: 12, unit: 'paquetes', min: 5 },
  ];

  const requests = [
    { id: 'r1', artist: 'Colectivo Lunas Rotas', email: 'lunasrotas@ejemplo.com', type: 'Música', date: iso(30), time: '21:00',
      desc: 'Presentación de nuestro primer EP con banda completa. Esperamos unas 80 personas.', tech: '2 micrófonos, bajo amplificado y monitoreo de piso.', status: 'pendiente', created: todayISO(), source: 'Instagram (mensaje directo)', eventId: null },
    { id: 'r2', artist: 'Ana Beltrán · Ilustradora', email: 'ana.beltran@ejemplo.com', type: 'Exposición', date: iso(26), time: '17:00',
      desc: 'Muestra de ilustraciones y afiches con venta de láminas.', tech: 'Iluminación cálida sobre las paredes y 6 caballetes.', status: 'pendiente', created: todayISO(), source: 'Formulario del perfil', eventId: null },
    { id: 'r3', artist: 'Grupo Teatral El Zócalo', email: 'elzocalo@ejemplo.com', type: 'Teatro', date: iso(33), time: '20:30',
      desc: 'Obra en un acto de 50 minutos para 12 actores.', tech: 'Dos cenitales, sonido de sala y cortina negra.', status: 'pendiente', created: todayISO(), source: 'Formulario del perfil', eventId: null },
  ];

  return {
    v: 1, seq, seedDate: todayISO(), members, events, inventory, requests, attendance: {},
    counters: { ev: seq, prod: inventory.length, req: requests.length },
    session: { userId: 'm1', role: 'coord' },
  };
}

/* ----------------------------------------------------------
   5. ESTADO CENTRALIZADO
   ---------------------------------------------------------- */
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.v === 1 && Array.isArray(s.events)) return s; }
  } catch (e) { /* sin persistencia: se usa solo memoria */ }
  return buildSeed();
}
let state = load();
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignorar */ } }

// Tema visual (oscuro por defecto). Se recuerda en el navegador si hay localStorage.
const THEME_KEY = 'casaJiron.tema';
let theme = 'dark';
try { const t = localStorage.getItem(THEME_KEY); if (t === 'light' || t === 'dark') theme = t; } catch (e) { /* sin persistencia */ }
function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', theme === 'light' ? '#EEF0F8' : '#0B0B17');
}
function themeBtn(extra = '') {
  const next = theme === 'dark' ? 'claro' : 'oscuro';
  return `<button class="btn btn-ghost btn-sm theme-btn ${extra}" data-action="toggle-theme" aria-label="Cambiar a modo ${next}" title="Cambiar a modo ${next}">${icon(theme === 'dark' ? 'sun' : 'moon')}<span class="lbl">Modo ${next}</span></button>`;
}
applyTheme();

// Estado efímero de interfaz (no se persiste)
const ui = {
  entered: false,
  route: 'inicio',
  calMonth: (() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })(),
  calMode: 'month',
  calSel: null,
  covFilter: 'todos',
  evFilter: 'Todos',
  attEvent: null,
  modal: null,
  lastKpi: {},
  routeChanged: true,
};

/* ----------------------------------------------------------
   6. SELECTORES / CÁLCULOS
   ---------------------------------------------------------- */
const member = id => state.members.find(m => m.id === id);
const cur = () => member(state.session.userId) || state.members[0];
const isCoord = () => state.session.role === 'coord';
// Reglas de acceso: la vista de coordinación solo admite cuentas de Coordinación; la de integrante, el resto.
const isCoordUser = m => !!m && m.role === 'Coordinación';
const roleOfUser = m => (isCoordUser(m) ? 'coord' : 'member');
const usersFor = role => state.members.filter(m => roleOfUser(m) === role);
const demoUsersFor = role => usersFor(role).filter(m => m.demo);
function syncRole() { state.session.role = roleOfUser(cur()); }
function pickRole(role) {
  if (roleOfUser(cur()) === role) return;
  const next = demoUsersFor(role)[0] || usersFor(role)[0];
  if (next) state.session.userId = next.id;
  syncRole(); save();
}
const eventById = id => state.events.find(e => e.id === id);
const sortedEvents = () => [...state.events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
const upcoming = () => sortedEvents().filter(e => e.date >= todayISO());

function evStats(ev) {
  let cap = 0, taken = 0;
  AREAS.forEach(a => { cap += ev.slots[a.id].cap; taken += ev.slots[a.id].people.length; });
  const pct = cap ? Math.round((taken / cap) * 100) : 0;
  return { cap, taken, open: cap - taken, pct, complete: cap > 0 && taken >= cap };
}
const evTone = st => (st.complete ? 'ok' : st.pct >= 50 ? 'warn' : 'bad');
const TONE_LABEL = { ok: 'Cobertura completa', warn: 'Cobertura parcial', bad: 'Puestos pendientes' };
function slotState(sl) {
  if (sl.cap > 0 && sl.people.length >= sl.cap) return { label: 'Completo', tone: 'ok' };
  if (sl.people.length === 0) return { label: 'Pendiente', tone: 'bad' };
  return { label: 'Disponible', tone: 'warn' };
}
function areaOf(ev, uid) { return AREAS.find(a => ev.slots[a.id].people.includes(uid)) || null; }
function myShifts(uid) {
  const out = [];
  sortedEvents().forEach(ev => AREAS.forEach(a => { if (ev.slots[a.id].people.includes(uid)) out.push({ ev, area: a }); }));
  return out;
}
function openSlots(list) {
  const out = [];
  list.forEach(ev => AREAS.forEach(a => {
    const sl = ev.slots[a.id];
    if (sl.cap - sl.people.length > 0) out.push({ ev, area: a, open: sl.cap - sl.people.length, sl });
  }));
  return out;
}
function globalStats() {
  const ups = upcoming();
  let cap = 0, taken = 0, complete = 0, incomplete = 0, open = 0;
  const byArea = Object.fromEntries(AREAS.map(a => [a.id, { cap: 0, taken: 0 }]));
  ups.forEach(ev => {
    const s = evStats(ev);
    cap += s.cap; taken += s.taken; open += s.open;
    if (s.complete) complete++; else incomplete++;
    AREAS.forEach(a => { byArea[a.id].cap += ev.slots[a.id].cap; byArea[a.id].taken += ev.slots[a.id].people.length; });
  });
  return { total: ups.length, complete, incomplete, open, cap, taken, pct: cap ? Math.round((taken / cap) * 100) : 0, byArea };
}

/* ----------------------------------------------------------
   7. ACCIONES (lógica de negocio)
   ---------------------------------------------------------- */
function takeShift(evId, areaId, uid = cur().id) {
  const ev = eventById(evId); if (!ev) return false;
  const sl = ev.slots[areaId]; const m = member(uid);
  if (!sl || sl.cap === 0) { toast('err', 'Puesto inexistente', 'Ese puesto no está habilitado en este evento.'); return false; }
  if (sl.people.length >= sl.cap) { toast('err', 'Puesto completo', 'Ya no quedan cupos en ' + AREA[areaId].name + '.'); return false; }
  if (sl.people.includes(uid)) { toast('warn', 'Ya estás anotado', m.name + ' ya está en ' + AREA[areaId].name + ' en este evento.'); return false; }
  const other = areaOf(ev, uid);
  if (other) { toast('warn', 'Ya tenés un puesto en este evento', 'Estás en ' + other.name + '. Cancelalo primero para cambiar de puesto.'); return false; }
  sl.people.push(uid);
  save();
  const st = evStats(ev);
  let msg = AREA[areaId].name + ' · ' + ev.title;
  if (st.complete) msg = 'Cobertura completa en ' + ev.title + ' 🎉';
  else if (sl.people.length >= sl.cap) msg = 'Cobertura completa en ' + AREA[areaId].name + ' · ' + ev.title;
  try { if (navigator.vibrate) navigator.vibrate(35); } catch (e) { /* sin vibración */ }
  toast('ok', '¡Te anotaste correctamente!', msg);
  return true;
}
function cancelShift(evId, areaId, uid = cur().id) {
  const ev = eventById(evId); if (!ev) return false;
  const sl = ev.slots[areaId];
  const i = sl.people.indexOf(uid);
  if (i < 0) return false;
  sl.people.splice(i, 1);
  if (state.attendance[evId]) delete state.attendance[evId][uid];
  save();
  toast('info', 'Turno cancelado', 'Se liberó un cupo en ' + AREA[areaId].name + ' · ' + ev.title);
  return true;
}
function changeCap(evId, areaId, delta) {
  const ev = eventById(evId); const sl = ev && ev.slots[areaId]; if (!sl) return;
  const next = sl.cap + delta;
  if (next < sl.people.length || next < 0 || next > 12) return;
  if (next === 0 && AREAS.every(a => a.id === areaId ? true : ev.slots[a.id].cap === 0)) return; // al menos 1 puesto en total
  sl.cap = next; save();
}

/* ----------------------------------------------------------
   8. TOASTS
   ---------------------------------------------------------- */
function toast(type, title, msg = '') {
  const box = $('#toasts'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (type === 'ok' ? '' : type);
  el.setAttribute('role', 'status');
  const ic = type === 'ok' ? 'checkCircle' : type === 'err' ? 'alert' : type === 'warn' ? 'alert' : 'info';
  el.innerHTML = `${icon(ic)}<div><b>${esc(title)}</b>${msg ? `<span>${esc(msg)}</span>` : ''}</div>`;
  box.appendChild(el);
  while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3800);
}

/* ----------------------------------------------------------
   9. COMPONENTES DE VISTA
   ---------------------------------------------------------- */
const bar = (pct, tone = '', thin = false) => `<div class="bar ${tone ? 'tone-' + tone : ''} ${thin ? 'thin' : ''}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="--w:${pct}%"></i></div>`;
const toneChip = tone => `<span class="chip tone-${tone}">${TONE_LABEL[tone]}</span>`;
const emptyState = (ic, title, text, btn = '') => `<div class="empty-state">${icon(ic)}<h3>${esc(title)}</h3><p>${esc(text)}</p>${btn}</div>`;

function eventCard(ev) {
  const st = evStats(ev); const tone = evTone(st);
  return `<article class="card ev-card hoverable tone-${tone}">
    <div class="row"><span class="pill">${esc(ev.type)}</span>${toneChip(tone)}</div>
    <h3>${esc(ev.title)}</h3>
    <div class="ev-meta"><span>${icon('calendar')}${fmtShort(ev.date)}</span><span>${icon('clock')}${esc(ev.time)} hs</span></div>
    <div>
      <div class="cov-line"><span><b>${st.taken}/${st.cap}</b> puestos cubiertos</span><b>${st.pct}%</b></div>
      ${bar(st.pct, tone)}
    </div>
    <div class="foot">
      <span class="hint">${st.open ? `Faltan ${st.open} ${plural(st.open, 'puesto', 'puestos')}` : 'Todos los puestos cubiertos'}</span>
      <button class="btn btn-cyan btn-sm" data-action="open-event" data-id="${ev.id}">Ver evento ${icon('arrow')}</button>
    </div>
  </article>`;
}

function memberOptions(selected) {
  const group = usersFor(state.session.role);
  const demo = group.filter(m => m.demo);
  const rest = group.filter(m => !m.demo);
  const opt = m => `<option value="${m.id}" ${m.id === selected ? 'selected' : ''}>${esc(m.name)} — ${esc(m.role)}</option>`;
  return `<optgroup label="${isCoord() ? 'Cuentas de coordinación' : 'Integrantes de la demo'}">${demo.map(opt).join('')}</optgroup>${rest.length ? `<optgroup label="Otros integrantes (${rest.length})">${rest.map(opt).join('')}</optgroup>` : ''}`;
}

/* ----------------------------------------------------------
   10. VISTAS
   ---------------------------------------------------------- */
function viewInicio() {
  const g = globalStats(); const me = cur(); const ups = upcoming();
  const pend = openSlots(ups);
  const kpis = [
    { key: 'total', val: g.total, lbl: 'Próximos eventos', ic: 'calendar', k: 'var(--cyan)' },
    { key: 'complete', val: g.complete, lbl: 'Eventos completamente cubiertos', ic: 'checkCircle', k: 'var(--green)' },
    { key: 'incomplete', val: g.incomplete, lbl: 'Eventos con puestos pendientes', ic: 'alert', k: 'var(--pink)' },
    { key: 'open', val: g.open, lbl: 'Turnos disponibles', ic: 'zap', k: 'var(--yellow)' },
    { key: 'members', val: state.members.length, lbl: 'Integrantes del colectivo', ic: 'users', k: 'var(--cyan)' },
  ];
  return `
  <section class="hero">
    <div>
      <div class="mono" style="font-size:.7rem;letter-spacing:.14em;color:var(--cyan)">${isCoord() ? 'VISTA DE COORDINACIÓN' : 'VISTA DE INTEGRANTE'}</div>
      <h1>Hola, ${esc(me.name)} 👋</h1>
      <p>${isCoord()
        ? `Coordinación ve en un solo lugar qué eventos están cubiertos y cuáles todavía necesitan gente. La cobertura general es del <b>${g.pct}%</b>.`
        : `Elegí los turnos que más te convengan. Hoy hay <b>${g.open}</b> ${plural(g.open, 'turno disponible', 'turnos disponibles')} en ${g.incomplete} ${plural(g.incomplete, 'evento', 'eventos')}.`}</p>
    </div>
    <div class="hero-actions">
      <button class="btn btn-primary" data-action="first-incomplete">${icon('zap')} Cubrir un puesto pendiente</button>
      <button class="btn btn-ghost" data-route="problema">${icon('help')} ¿Qué problema resolvemos?</button>
    </div>
  </section>

  <section class="grid g-kpi" aria-label="Indicadores generales">
    ${kpis.map(k => `<div class="card kpi" style="--k:${k.k}"><div class="kpi-ic">${icon(k.ic)}</div><div class="num" data-kpi="${k.key}">${k.val}</div><div class="lbl">${k.lbl}</div></div>`).join('')}
  </section>

  <div class="section-title"><span class="tag">// 01</span><h2>Próximos eventos</h2><span class="grow"></span>
    <button class="btn btn-ghost btn-sm" data-route="eventos">Ver todos ${icon('arrow')}</button></div>
  ${ups.length ? `<div class="grid g-cards">${ups.slice(0, 3).map(eventCard).join('')}</div>` : emptyState('calendar', 'No hay eventos próximos', 'Creá un evento para empezar a organizar los turnos.', isCoord() ? `<button class="btn btn-primary" data-action="new-event">${icon('plus')} Crear evento</button>` : '')}

  <div class="section-title"><span class="tag">// 02</span><h2>Puestos que necesitan cubrirse</h2><span class="grow"></span>
    <button class="btn btn-ghost btn-sm" data-route="cobertura">Ver cobertura ${icon('arrow')}</button></div>
  ${pend.length ? `<div class="card list-card">${pend.map(pendingRow).join('')}</div>` : emptyState('checkCircle', '¡Todo cubierto!', 'No quedan puestos pendientes en los próximos eventos.')}
  `;
}

function pendingRow({ ev, area, open, sl }) {
  const me = cur().id;
  const mine = sl.people.includes(me);
  const other = !mine && areaOf(ev, me);
  let btn;
  if (mine) btn = `<span class="chip ok">${icon('check')} Ya estás anotado</span>`;
  else if (other) btn = `<button class="btn btn-sm btn-ghost" disabled title="Ya tenés un puesto en este evento">Ya tenés puesto</button>`;
  else btn = `<button class="btn btn-sm btn-green" data-action="take" data-ev="${ev.id}" data-area="${area.id}">Tomar turno</button>`;
  return `<div class="row-item" style="--area:${area.color}">
    <div class="area-ic">${icon(area.icon)}</div>
    <div class="row-main"><b>${area.name} — ${esc(ev.title)}</b><small>${fmtShort(ev.date)} · ${esc(ev.time)} hs · ${sl.people.length}/${sl.cap} cubiertos</small></div>
    <span class="chip tone-${sl.people.length ? 'warn' : 'bad'}">Falta${open > 1 ? 'n' : ''} ${open}</span>
    <div class="row-actions">${btn}<button class="btn btn-sm btn-ghost" data-action="open-event" data-id="${ev.id}">Ver evento</button></div>
  </div>`;
}

/* ---------- Calendario ---------- */
function agendaRow(ev) {
  const st = evStats(ev), tone = evTone(st); const d = fromISO(ev.date);
  return `<div class="row-item tap" data-action="open-event" data-id="${ev.id}" role="button" tabindex="0">
    <div class="date-block"><b>${d.getDate()}</b><small>${d.toLocaleDateString('es-AR', { month: 'short' }).replace('.', '')}</small></div>
    <div class="row-main"><b>${esc(ev.title)}</b><small class="muted">${esc(ev.time)} hs · ${esc(ev.type)} · ${st.taken}/${st.cap} puestos</small>${bar(st.pct, tone, true)}</div>
    <span class="chip tone-${tone}">${st.pct}%</span></div>`;
}
function viewCalendario() {
  const { y, m } = ui.calMonth;
  const modeBtns = `<div class="tabs"><button class="${ui.calMode === 'month' ? 'on' : ''}" data-action="cal-mode" data-mode="month">Mes</button><button class="${ui.calMode === 'list' ? 'on' : ''}" data-action="cal-mode" data-mode="list">Lista</button></div>`;
  const head = `<div class="page-head"><div class="grow"><div class="tag">// CALENDARIO COMPARTIDO</div><h1>Calendario</h1><p>Tocá un día o un evento para ver sus puestos y tomar un turno.</p></div></div>`;

  if (ui.calMode === 'list') {
    const list = sortedEvents();
    return head + `<div class="toolbar">${modeBtns}</div>` + (list.length
      ? `<div class="card list-card">${list.map(agendaRow).join('')}</div>`
      : emptyState('calendar', 'No hay eventos cargados', 'Cuando se cree el primer evento va a aparecer acá.'));
  }

  const first = new Date(y, m, 1); const offset = (first.getDay() + 6) % 7; const days = new Date(y, m + 1, 0).getDate();
  const cells = Math.ceil((offset + days) / 7) * 7;
  const byDate = {}; sortedEvents().forEach(e => (byDate[e.date] = byDate[e.date] || []).push(e));
  const prefix = `${y}-${pad(m + 1)}`;
  const sel = ui.calSel && ui.calSel.startsWith(prefix) ? ui.calSel : null;
  let grid = '';
  for (let i = 0; i < cells; i++) {
    const dnum = i - offset + 1; const d = new Date(y, m, dnum); const iso = toISO(d);
    if (dnum < 1 || dnum > days) { grid += `<div class="cal-cell out"><span class="d">${d.getDate()}</span></div>`; continue; }
    const evs = byDate[iso] || [];
    grid += `<button class="cal-cell ${iso === todayISO() ? 'today' : ''} ${iso === sel ? 'sel' : ''}" data-action="cal-day" data-date="${iso}" aria-label="${fmtLong(iso)}${evs.length ? ', ' + evs.length + ' eventos' : ''}"><span class="d">${d.getDate()}</span><span class="dots">${evs.slice(0, 3).map(e => `<i class="${evTone(evStats(e))}"></i>`).join('')}</span></button>`;
  }
  const shown = sel ? (byDate[sel] || []) : sortedEvents().filter(e => e.date.startsWith(prefix));
  const agendaTitle = sel ? fmtLong(sel) : 'Eventos de ' + fmtMonth(y, m);
  return head + `<div class="toolbar">
      <div class="cal-nav"><button class="icon-btn" data-action="cal-prev" aria-label="Mes anterior">${icon('left')}</button><div class="cal-title">${fmtMonth(y, m)}</div><button class="icon-btn" data-action="cal-next" aria-label="Mes siguiente">${icon('right')}</button></div></div>
    <div class="toolbar">${modeBtns}<button class="btn btn-ghost btn-sm" data-action="cal-today" style="margin-left:auto">Hoy</button></div>
    <div class="card cal"><div class="cal-head">${['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => `<div>${d}</div>`).join('')}</div><div class="cal-grid">${grid}</div>
    <div class="legend"><span><i style="background:var(--green)"></i>Completa</span><span><i style="background:var(--yellow)"></i>Parcial</span><span><i style="background:var(--pink)"></i>Pendiente</span></div></div>
    <div class="agenda-head"><h2>${agendaTitle}</h2>${sel ? `<button class="btn btn-ghost btn-sm" data-action="cal-day" data-date="${sel}">Ver todo el mes</button>` : ''}</div>
    ${shown.length ? `<div class="card list-card">${shown.map(agendaRow).join('')}</div>` : emptyState('calendar', 'Sin eventos', sel ? 'No hay eventos programados para este día.' : 'No hay eventos en este mes.')}`;
}

/* ---------- Eventos ---------- */
function viewEventos() {
  const types = ['Todos', ...EVENT_TYPES.filter(t => state.events.some(e => e.type === t))];
  if (!types.includes(ui.evFilter)) ui.evFilter = 'Todos';
  const list = sortedEvents().filter(e => ui.evFilter === 'Todos' || e.type === ui.evFilter);
  return `<div class="page-head"><div class="grow"><div class="tag">// PROGRAMACIÓN</div><h1>Eventos</h1><p>Todos los eventos del colectivo con su estado de cobertura.</p></div></div>
    <div class="toolbar"><div class="tabs">${types.map(t => `<button class="${ui.evFilter === t ? 'on' : ''}" data-action="ev-filter" data-type="${esc(t)}">${esc(t)}</button>`).join('')}</div><span class="grow"></span><span class="hint">${list.length} ${plural(list.length, 'evento', 'eventos')}</span></div>
    ${list.length ? `<div class="grid g-cards">${list.map(eventCard).join('')}</div>` : emptyState('ticket', 'No hay eventos', 'No se encontraron eventos para este filtro.')}`;
}

/* ---------- Mis turnos ---------- */
function viewMisTurnos() {
  const me = cur(); const shifts = myShifts(me.id); const avail = openSlots(upcoming());
  return `<div class="page-head"><div class="grow"><div class="tag">// AUTOGESTIÓN</div><h1>Mis turnos</h1><p>Turnos de <b>${esc(me.name)}</b> (${esc(me.role)}). Si cambiás de integrante en el selector de arriba, se muestran los turnos de esa persona.</p></div>
    <div class="chip cyan" style="font-size:.85rem;padding:.35rem .9rem">${shifts.length} ${plural(shifts.length, 'turno', 'turnos')}</div></div>
    ${shifts.length ? `<div class="grid g-2">${shifts.map(({ ev, area }) => {
      const st = evStats(ev), tone = evTone(st);
      return `<article class="card shift-card tone-${tone}" style="--area:${area.color}">
        <div><div class="row" style="display:flex;gap:.5rem;align-items:center;margin-bottom:.5rem"><div class="area-ic">${icon(area.icon)}</div><span class="chip ok">${icon('check')} Confirmado</span></div>
          <h3>${esc(ev.title)}</h3>
          <div class="shift-meta"><span>${icon('calendar')}${fmtLong(ev.date)}</span><span>${icon('clock')}${esc(ev.time)} hs</span><span>${icon(area.icon)}Puesto: <b>${area.name}</b></span></div>
          <div style="margin-top:.7rem">${toneChip(tone)} <span class="hint">· ${st.pct}% del evento cubierto</span></div></div>
        <div class="acts"><button class="btn btn-danger btn-sm" data-action="cancel" data-ev="${ev.id}" data-area="${area.id}">Cancelar turno</button><button class="btn btn-ghost btn-sm" data-action="open-event" data-id="${ev.id}">Ver evento</button></div>
      </article>`;
    }).join('')}</div>` : emptyState('userCheck', 'Todavía no tenés turnos', 'Elegí un puesto de la lista de abajo y tocá "Tomar turno".')}
    <div class="section-title"><span class="tag">// DISPONIBLES</span><h2>Turnos disponibles</h2><span class="grow"></span><span class="chip warn">${avail.length}</span></div>
    ${avail.length ? `<div class="card list-card">${avail.map(pendingRow).join('')}</div>` : emptyState('checkCircle', '¡Todo cubierto!', 'No quedan puestos pendientes en los próximos eventos.')}`;
}

/* ---------- Cobertura ---------- */
function viewCobertura() {
  const g = globalStats();
  const all = upcoming();
  const f = ui.covFilter;
  const list = all.filter(e => f === 'todos' ? true : f === 'completos' ? evStats(e).complete : !evStats(e).complete);
  const tone = g.pct >= 100 ? 'ok' : g.pct >= 50 ? 'warn' : 'bad';
  const dcol = { ok: 'var(--green)', warn: 'var(--yellow)', bad: 'var(--pink)' }[tone];
  return `<div class="page-head"><div class="grow"><div class="tag">// PANEL EN TIEMPO REAL</div><h1>Cobertura</h1><p>El estado de todos los eventos en una sola pantalla.</p></div></div>
    <div class="callout">${icon('info')}<div><b>Antes:</b> esta información estaba repartida entre mensajes de WhatsApp. <b>Ahora:</b> se actualiza sola cada vez que alguien toma o cancela un turno.</div></div>
    <div class="stats-wrap">
      <div class="card donut-box"><div class="mono hint" style="letter-spacing:.1em">COBERTURA GENERAL</div>
        <div class="donut" style="--p:${g.pct};--dc:${dcol}"><b>${g.pct}%</b></div>
        <div class="hint">${g.taken} de ${g.cap} puestos cubiertos</div>
        <div class="mini-counts"><span class="chip ok">${g.complete} completos</span><span class="chip bad">${g.incomplete} incompletos</span></div></div>
      <div class="card"><div class="mono hint" style="letter-spacing:.1em;margin-bottom:.9rem">COBERTURA POR ÁREA · PRÓXIMOS EVENTOS</div>
        <div class="area-stats">${AREAS.map(a => {
          const s = g.byArea[a.id]; const p = s.cap ? Math.round(s.taken / s.cap * 100) : 0;
          return `<div class="area-stat" style="--area:${a.color}"><div class="name">${icon(a.icon)}${a.name}</div>${bar(p, '', true)}<div class="val">${s.taken}/${s.cap}</div></div>`;
        }).join('')}</div></div>
    </div>
    <div class="toolbar"><div class="tabs">${[['todos', 'Todos'], ['completos', 'Completos'], ['incompletos', 'Incompletos']].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-action="cov-filter" data-f="${k}">${l}</button>`).join('')}</div><span class="grow"></span><span class="hint">${list.length} ${plural(list.length, 'evento', 'eventos')}</span></div>
    ${list.length ? `<div class="grid g-cards">${list.map(ev => {
      const st = evStats(ev), t = evTone(st);
      const missing = openSlots([ev]);
      return `<article class="card ev-card hoverable tone-${t}">
        <div class="row"><span class="pill">${fmtShort(ev.date)} · ${esc(ev.time)}</span>${toneChip(t)}</div>
        <h3>${esc(ev.title)}</h3>
        <div class="ev-meta"><span>Requeridos: <b>${st.cap}</b></span><span>Ocupados: <b>${st.taken}</b></span><span>Cobertura: <b>${st.pct}%</b></span></div>
        ${bar(st.pct, t)}
        <div><div class="hint" style="margin-bottom:.35rem">${missing.length ? 'Todavía falta cubrir:' : 'No falta cubrir ningún puesto'}</div>
          <div class="missing">${missing.map(({ area, open }) => `<span class="chip" style="--area:${area.color};color:${area.color};border-color:color-mix(in srgb, ${area.color} 50%, transparent)">${icon(area.icon)} ${area.name} ×${open}</span>`).join('') || `<span class="chip ok">${icon('check')} Completo</span>`}</div></div>
        <div class="foot"><span></span><button class="btn btn-cyan btn-sm" data-action="open-event" data-id="${ev.id}">Ver evento ${icon('arrow')}</button></div>
      </article>`;
    }).join('')}</div>` : emptyState('chart', f === 'completos' ? 'Ningún evento completo todavía' : 'No hay eventos incompletos', 'Probá con otro filtro.')}`;
}

/* ---------- Inventario ---------- */
const stockOf = p => (p.qty <= 0 ? { k: 'out', label: 'Sin stock', tone: 'bad' } : p.qty <= p.min ? { k: 'low', label: 'Stock bajo', tone: 'warn' } : { k: 'ok', label: 'Normal', tone: 'ok' });
function viewInventario() {
  const low = state.inventory.filter(p => stockOf(p).k !== 'ok').length;
  return `<div class="page-head"><div class="grow"><div class="tag">// BARRA Y COMIDA</div><h1>Inventario</h1><p>Reemplaza a la pizarra física: cantidades y stock bajo a la vista de todo el equipo.</p></div></div>
    ${low ? `<div class="callout">${icon('alert')}<div><b>${low} ${plural(low, 'producto', 'productos')}</b> con stock bajo o agotado. Conviene reponer antes del próximo evento.</div></div>` : ''}
    ${state.inventory.length ? `<div class="stack">${state.inventory.map(p => { const s = stockOf(p); return `<div class="card inv-item ${s.k === 'ok' ? '' : s.k}">
      <div class="inv-main"><b>${esc(p.name)}</b><small>${esc(p.unit)} · mínimo ${p.min}</small><span class="chip tone-${s.tone}">${s.k !== 'ok' ? icon('alert') : icon('check')} ${s.label}</span></div>
      <div class="qty"><button data-action="inv-dec" data-id="${p.id}" ${p.qty <= 0 ? 'disabled' : ''} aria-label="Restar uno">−</button><b>${p.qty}</b><button data-action="inv-inc" data-id="${p.id}" aria-label="Sumar uno">+</button></div></div>`; }).join('')}</div>`
      : emptyState('box', 'El inventario está vacío', 'Agregá el primer producto con el botón "Nuevo producto".')}`;
}

/* ---------- Asistencia ---------- */
function viewAsistencia() {
  const evs = sortedEvents();
  const head = `<div class="page-head"><div class="grow"><div class="tag">// REGISTRO</div><h1>Asistencia</h1><p>Planilla por evento, armada automáticamente con las personas anotadas.</p></div></div>`;
  if (!evs.length) return head + emptyState('clipboard', 'No hay eventos', 'Creá un evento para poder registrar asistencia.');
  if (!ui.attEvent || !eventById(ui.attEvent)) ui.attEvent = (evs.find(e => e.date >= todayISO()) || evs[0]).id;
  const ev = eventById(ui.attEvent);
  const rows = [];
  AREAS.forEach(a => ev.slots[a.id].people.forEach(uid => rows.push({ m: member(uid), area: a })));
  const att = state.attendance[ev.id] || {};
  const pres = rows.filter(r => att[r.m.id] === 'presente').length, aus = rows.filter(r => att[r.m.id] === 'ausente').length;
  const can = isCoord();
  return head + `<div class="field sel-ev"><label for="att-ev">Evento</label><select id="att-ev" data-change="att-event">${evs.map(e => `<option value="${e.id}" ${e.id === ev.id ? 'selected' : ''}>${esc(e.title)} — ${fmtShort(e.date)}</option>`).join('')}</select></div>
    <div class="toolbar"><span class="chip ok">${pres} presentes</span><span class="chip bad">${aus} ausentes</span><span class="chip">${rows.length - pres - aus} sin marcar</span></div>
    ${can && rows.length ? `<button class="btn btn-green btn-block" data-action="att-all" style="margin-bottom:.8rem">${icon('check')} Marcar todos presentes</button>` : ''}
    ${!can ? `<div class="callout">${icon('info')}<div>Solo la <b>vista de coordinación</b> puede registrar asistencia. Cambiá la vista desde tu perfil (arriba a la derecha).</div></div>` : ''}
    ${rows.length ? `<div class="stack">${rows.map(({ m, area }) => { const s = att[m.id]; return `<div class="card att-item"><div class="att-head">${avatar(m)}<div class="grow"><b>${esc(m.name)}</b><span class="chip" style="color:${area.color};border-color:color-mix(in srgb, ${area.color} 50%, transparent)">${icon(area.icon)} ${area.name}</span></div>
        ${s === 'presente' ? '<span class="chip ok">Presente</span>' : s === 'ausente' ? '<span class="chip bad">Ausente</span>' : '<span class="chip">Sin marcar</span>'}</div>
        <div class="att-btns"><button class="btn btn-ghost ${s === 'presente' ? 'is-on-ok' : ''}" data-action="att-mark" data-uid="${m.id}" data-s="presente" ${can ? '' : 'disabled'}>Presente</button><button class="btn btn-ghost ${s === 'ausente' ? 'is-on-bad' : ''}" data-action="att-mark" data-uid="${m.id}" data-s="ausente" ${can ? '' : 'disabled'}>Ausente</button></div></div>`; }).join('')}</div>`
      : emptyState('users', 'Nadie se anotó todavía', 'Cuando los integrantes tomen turnos en este evento, van a aparecer acá.', `<button class="btn btn-cyan" data-action="open-event" data-id="${ev.id}">Ver evento</button>`)}`;
}

/* ---------- Reservas ---------- */
const REQ_STATUS = { pendiente: ['warn', 'Solicitud pendiente'], aprobada: ['ok', 'Aprobada'], rechazada: ['bad', 'Rechazada'], convertida: ['cyan', 'Convertida en evento'] };
function viewReservas() {
  const reqs = [...state.requests].reverse();
  const pend = state.requests.filter(r => r.status === 'pendiente').length;
  return `<div class="page-head"><div class="grow"><div class="tag">// SIMULACIÓN DE INTEGRACIÓN</div><h1>Reservas</h1><p>Así llegarían las reservas externas al sistema interno, en lugar de perderse en mensajes directos.</p></div>
    ${isCoord() ? `<span class="chip warn">${pend} ${plural(pend, 'pendiente', 'pendientes')}</span>` : ''}</div>
    <div class="callout">${icon('info')}<div>Es una <b>demo</b>: no se envían correos ni se conecta Instagram. Tocá <b>Nueva solicitud</b> para simular el formulario que vería una banda externa.</div></div>
    ${reqs.length ? `<div class="req-list">${reqs.map(reqCard).join('')}</div>` : emptyState('inbox', 'No hay solicitudes', 'Enviá una desde "Nueva solicitud" para verla acá.')}
    ${!isCoord() ? `<p class="hint" style="margin-top:.8rem">${icon('info')} Aprobar o rechazar está disponible en la vista de coordinación.</p>` : ''}`;
}
function reqCard(r) {
  const [tone, label] = REQ_STATUS[r.status];
  const acts = [`<button class="btn btn-ghost btn-sm" data-action="req-view" data-id="${r.id}">${icon('eye')} Consultar</button>`];
  if (isCoord() && r.status === 'pendiente') acts.push(`<button class="btn btn-green btn-sm" data-action="req-approve" data-id="${r.id}">${icon('check')} Aprobar</button>`, `<button class="btn btn-danger btn-sm" data-action="req-reject" data-id="${r.id}">${icon('x')} Rechazar</button>`);
  if (isCoord() && r.status === 'aprobada') acts.push(`<button class="btn btn-cyan btn-sm" data-action="req-convert" data-id="${r.id}">${icon('calendar')} Convertir en evento</button>`);
  if (r.status === 'convertida' && eventById(r.eventId)) acts.push(`<button class="btn btn-cyan btn-sm" data-action="open-event" data-id="${r.eventId}">Ver evento</button>`);
  return `<article class="card req-card tone-${tone === 'cyan' ? 'ok' : tone}"><div class="row"><h3>${esc(r.artist)}</h3><span class="chip ${tone}">${label}</span></div>
    <div class="ev-meta" style="margin-top:.35rem"><span class="pill">${esc(r.type)}</span><span>${icon('calendar')}${fmtShort(r.date)}</span><span>${icon('clock')}${esc(r.time)} hs</span></div>
    <p>${esc(r.desc || 'Sin descripción.')}</p><div class="acts">${acts.join('')}</div></article>`;
}

/* ---------- ¿Qué problema resolvemos? ---------- */
function viewProblema() {
  const node = (n, t, s, hot) => `<div class="flow-node ${hot ? 'hot' : ''}">${hot ? '<span class="hot-tag">CUELLO DE BOTELLA</span>' : ''}<span class="n">${n}</span><b>${t}</b><small>${s}</small></div>`;
  const arrow = `<div class="flow-arrow">${icon('arrow')}</div>`;
  const out = (items, ic) => `<div class="outcomes">${items.map(i => `<div class="outcome">${icon(ic)}${i}</div>`).join('')}</div>`;
  const first = upcoming().find(e => !evStats(e).complete);
  return `<div class="page-head"><div class="grow"><div class="tag">// MODO PRESENTACIÓN</div><h1>¿Qué problema resolvemos?</h1><p>De un embudo manual que depende de una sola persona a un circuito abierto de autogestión entre los 50 integrantes.</p></div></div>
  <div class="tools-row" style="margin-bottom:1.2rem">
    <div class="tool-pill">Instagram<small>reservas · 1 persona</small></div><div class="tool-pill">WhatsApp<small>coordinación · 50 personas</small></div><div class="tool-pill">Excel<small>administración · 2 o 3 personas</small></div><div class="tool-pill">Pizarra física<small>inventario · presencial</small></div>
    <span class="hint">→ cuatro herramientas desconectadas</span></div>

  <section class="ba before"><div class="ba-head"><span class="ba-badge">ANTES</span><h2>Coordinación manual y centralizada</h2></div>
    <div class="flow">${node(1, 'Reserva por Instagram', 'Llega por mensaje directo')}${arrow}${node(2, 'Una persona procesa', 'Interpreta las necesidades de cada evento', true)}${arrow}${node(3, 'WhatsApp', 'Reenvía a mano qué puestos faltan')}${arrow}${node(4, 'Coordinación manual', 'Con 50 integrantes, sin días fijos')}</div>
    <div class="outcomes-title">Consecuencias</div>${out(['Centralización', 'Saturación de mensajes', 'Falta de visibilidad sobre la cobertura', 'Sobrecarga de tareas administrativas'], 'alert')}</section>

  <section class="ba after"><div class="ba-head"><span class="ba-badge">DESPUÉS</span><h2>Autogestión colaborativa en un solo lugar</h2></div>
    <div class="flow">${node(1, 'Se registra el evento', 'Una sola carga en el calendario compartido')}${arrow}${node(2, 'Se generan los puestos', 'Barra, sonido, luces y puerta con cupos')}${arrow}${node(3, 'Cada integrante toma su turno', 'Autopostulación según disponibilidad')}${arrow}${node(4, 'Cobertura automática', 'Se actualiza sola, en tiempo real')}</div>
    <div class="outcomes-title">Beneficios</div>${out(['Información compartida', 'Autogestión', 'Menos mensajes operativos', 'Mayor visibilidad', 'Menor dependencia de una sola persona'], 'checkCircle')}</section>

  <div class="section-title"><span class="tag">// MEDIR EL ÉXITO</span><h2>Indicadores propuestos</h2></div>
  <div class="grid g-4">
    <div class="card ind-card"><h4>Tiempo de cobertura</h4><p>Cuánto antes de cada evento quedan todos los turnos cubiertos.</p></div>
    <div class="card ind-card"><h4>Mensajes de coordinación</h4><p>Reducción de mensajes operativos en el grupo de WhatsApp.</p></div>
    <div class="card ind-card"><h4>Carga del nexo</h4><p>Horas semanales que una persona dedica a traducir reservas.</p></div>
    <div class="card ind-card"><h4>Adopción</h4><p>Cuántos de los 50 integrantes usan la app para tomar turnos.</p></div>
  </div>
  <div class="hero" style="margin-top:1.4rem"><div><h2 style="font-size:1.2rem">Probalo en vivo</h2><p>Abrí un evento con cobertura incompleta, tomá un turno y mirá cómo se actualizan el dashboard y “Mis turnos”.</p></div>
    <div class="hero-actions">${first ? `<button class="btn btn-primary" data-action="open-event" data-id="${first.id}">${icon('zap')} Abrir "${esc(first.title)}"</button>` : ''}<button class="btn btn-ghost" data-route="inicio">Ir al dashboard</button></div></div>`;
}

/* ----------------------------------------------------------
   11. ESTRUCTURA: bienvenida + shell
   ---------------------------------------------------------- */
function welcomeHTML() {
  syncRole();
  const demo = demoUsersFor(state.session.role);
  return `<main class="welcome">${themeBtn('theme-fab')}<div class="welcome-card">
    <div class="w-tag">// prototipo académico · datos ficticios</div>
    <div class="w-logo">CASA JIRÓN</div>
    <div class="w-sub">Plataforma de Autogestión Cultural</div>
    <p class="w-desc">Organizamos nuestros eventos, compartimos responsabilidades y fortalecemos la autogestión.</p>
    <div class="w-label">${isCoord() ? 'Cuentas de coordinación' : 'Cuentas de integrantes'} · demo, sin contraseñas</div>
    <div class="user-grid ${demo.length < 3 ? 'few' : ''}" role="radiogroup" aria-label="Integrante demostrativo">${demo.map(m => `<button class="user-card ${m.id === state.session.userId ? 'on' : ''}" role="radio" aria-checked="${m.id === state.session.userId}" data-action="pick-user" data-id="${m.id}">${avatar(m, 'lg')}<b>${esc(m.name)}</b><small>${esc(m.role)}</small></button>`).join('')}</div>
    <div class="w-role"><span class="w-label" style="margin:0">Vista</span><div class="seg" role="radiogroup"><button class="${state.session.role === 'coord' ? 'on' : ''}" data-action="set-role" data-role="coord">Vista de coordinación</button><button class="${state.session.role === 'member' ? 'on' : ''}" data-action="set-role" data-role="member">Vista de integrante</button></div></div>
    <p class="w-hint">${isCoord() ? 'Solo las cuentas de coordinación pueden ingresar a esta vista.' : 'Solo los integrantes pueden ingresar a esta vista.'}</p>
    <button class="btn btn-primary btn-lg" data-action="enter">Ingresar a la plataforma ${icon('arrow')}</button>
    <div class="w-foot">Complejo de Arte · La Plata · desde 2021<br>TP final · Introducción a los Lenguajes de Programación · FPyCS · UNLP</div>
  </div></main>`;
}

function navBadge(id) {
  if (id === 'mis-turnos') return myShifts(cur().id).length;
  if (id === 'cobertura') return globalStats().incomplete;
  if (id === 'reservas' && isCoord()) return state.requests.filter(r => r.status === 'pendiente').length;
  return 0;
}
function fabHTML() {
  if ((ui.route === 'calendario' || ui.route === 'eventos') && isCoord()) return `<button class="btn btn-primary fab" data-action="new-event">${icon('plus')} Crear evento</button>`;
  if (ui.route === 'inventario') return `<button class="btn btn-primary fab" data-action="new-product">${icon('plus')} Nuevo producto</button>`;
  if (ui.route === 'reservas') return `<button class="btn btn-primary fab" data-action="new-request">${icon('plus')} Nueva solicitud</button>`;
  return '';
}
function shellHTML() {
  const me = cur();
  const route = ROUTES.find(r => r.id === ui.route) || ROUTES[0];
  const tabs = [['inicio', 'Inicio', 'home'], ['calendario', 'Calendario', 'calendar'], ['mis-turnos', 'Mis turnos', 'userCheck'], ['cobertura', 'Cobertura', 'chart']];
  const moreBadge = MORE_ROUTES.reduce((n, id) => n + (id === 'reservas' ? navBadge(id) : 0), 0);
  const tabHtml = tabs.map(([id, label, ic]) => { const b = navBadge(id); return `<button class="tab ${ui.route === id ? 'active' : ''}" data-route="${id}" aria-label="${label}">${icon(ic)}<span>${label}</span>${b ? `<i class="dot ${id === 'cobertura' ? '' : 'cyan'}">${b}</i>` : ''}</button>`; }).join('')
    + `<button class="tab ${MORE_ROUTES.includes(ui.route) ? 'active' : ''}" data-action="open-more" aria-label="Más secciones">${icon('grid')}<span>Más</span>${moreBadge ? `<i class="dot">${moreBadge}</i>` : ''}</button>`;
  const sideNav = ROUTES.map(r => { const b = navBadge(r.id); return `<button class="nav-item ${ui.route === r.id ? 'active' : ''}" data-route="${r.id}">${icon(r.icon)}<span>${esc(r.label)}</span>${b ? `<i class="badge ${r.id === 'cobertura' ? 'bad' : ''}">${b}</i>` : ''}</button>`; }).join('');
  return `<div class="app">
    <aside class="sidebar" aria-label="Menú principal">
      <div class="brand"><div class="brand-logo">J</div><div><div class="brand-name">CASA JIRÓN</div><div class="brand-sub">Autogestión cultural</div></div></div>
      <nav class="nav">${sideNav}</nav>
      <div class="side-foot"><button class="side-user" data-action="open-profile">${avatar(me)}<span><b>${esc(me.name)}</b><small>${esc(me.role)} · ${isCoord() ? 'Vista coordinación' : 'Vista integrante'}</small></span></button></div>
    </aside>
    <header class="appbar">
      <div class="brand-logo">J</div>
      <div class="appbar-title"><small>Casa Jirón · ${isCoord() ? 'Coordinación' : 'Integrante'}</small>${esc(route.short || route.label)}</div>
      <button class="icon-btn" data-action="toggle-theme" aria-label="Cambiar a modo ${theme === 'dark' ? 'claro' : 'oscuro'}">${icon(theme === 'dark' ? 'sun' : 'moon')}</button>
      <button class="avatar-btn" data-action="open-profile" aria-label="Perfil de ${esc(me.name)}">${avatar(me)}</button>
    </header>
    <main class="view ${ui.routeChanged ? 'enter' : ''}" id="view">${viewFor(ui.route)}</main>
    ${fabHTML()}
    <nav class="tabbar" aria-label="Navegación principal">${tabHtml}</nav>
  </div>`;
}
function viewFor(r) {
  return ({ inicio: viewInicio, calendario: viewCalendario, eventos: viewEventos, 'mis-turnos': viewMisTurnos, cobertura: viewCobertura, inventario: viewInventario, asistencia: viewAsistencia, reservas: viewReservas, problema: viewProblema }[r] || viewInicio)();
}

/* ----------------------------------------------------------
   12. MODALES
   ---------------------------------------------------------- */
function slotCard(ev, a) {
  const sl = ev.slots[a.id]; if (sl.cap === 0) return '';
  const me = cur().id; const s = slotState(sl); const mine = sl.people.includes(me);
  const full = sl.people.length >= sl.cap; const pct = Math.round(sl.people.length / sl.cap * 100);
  const inOther = !mine && areaOf(ev, me);
  let action;
  if (mine) action = `<button class="btn btn-danger btn-sm" data-action="cancel" data-ev="${ev.id}" data-area="${a.id}">Cancelar mi turno</button>`;
  else if (full) action = `<button class="btn btn-ghost btn-sm" disabled>Sin cupos</button>`;
  else if (inOther) action = `<button class="btn btn-ghost btn-sm" disabled title="Ya estás en otro puesto de este evento">Ya estás en ${inOther.name}</button>`;
  else action = `<button class="btn btn-green btn-sm" data-action="take" data-ev="${ev.id}" data-area="${a.id}">Tomar turno</button>`;
  return `<div class="slot ${mine ? 'mine' : ''}" style="--area:${a.color}">
    <div class="slot-head"><div class="area-ic">${icon(a.icon)}</div><b>${a.name}</b><span class="chip tone-${s.tone}">${s.label}</span></div>
    <div class="slot-num">${sl.people.length}<small>/${sl.cap}</small></div>${bar(pct, '', true)}
    ${full ? `<div class="slot-note">${icon('checkCircle')} Cobertura completa</div>` : `<div class="hint">Faltan ${sl.cap - sl.people.length} ${plural(sl.cap - sl.people.length, 'persona', 'personas')}</div>`}
    <div class="people">${sl.people.map(id => { const m = member(id); return `<span class="who ${id === me ? 'me' : ''}">${avatar(m, 'sm')}${esc(id === me ? m.name + ' (vos)' : m.name)}</span>`; }).join('') || '<span class="empty">Nadie anotado todavía</span>'}</div>
    <div class="slot-actions">${action}</div>
    ${isCoord() ? `<div class="cap-adj"><span>Cupos</span><span class="mini"><button data-action="cap" data-ev="${ev.id}" data-area="${a.id}" data-d="-1" ${sl.cap <= sl.people.length ? 'disabled' : ''} aria-label="Quitar cupo">−</button><button data-action="cap" data-ev="${ev.id}" data-area="${a.id}" data-d="1" ${sl.cap >= 12 ? 'disabled' : ''} aria-label="Agregar cupo">+</button></span></div>` : ''}
  </div>`;
}

function modalEvent(id) {
  const ev = eventById(id); if (!ev) return null;
  const st = evStats(ev); const tone = evTone(st);
  return { size: '', html: `
    <div class="dialog-head"><div><div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin-bottom:.4rem"><span class="pill">${esc(ev.type)}</span>${toneChip(tone)}</div><h2 id="dlg-title">${esc(ev.title)}</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <div class="dialog-body">
      <div class="ev-info"><div class="info-box"><small>Fecha</small><b>${fmtLong(ev.date)}</b></div><div class="info-box"><small>Horario</small><b>${esc(ev.time)} hs</b></div><div class="info-box"><small>Tipo de actividad</small><b>${esc(ev.type)}</b></div><div class="info-box"><small>Anotados</small><b>${st.taken} ${plural(st.taken, 'persona', 'personas')}</b></div></div>
      <p class="muted" style="margin-bottom:1rem">${esc(ev.desc || 'Sin descripción.')}</p>
      <div class="cov-big"><div class="pct tone-${tone}">${st.pct}%</div><div class="grow"><div class="cov-line"><span><b>${st.taken}/${st.cap}</b> puestos cubiertos · ${st.open ? `faltan ${st.open}` : '¡cobertura completa!'}</span></div>${bar(st.pct, tone)}</div></div>
      <div class="as-user">${icon('userCheck')} Anotarte como: <select data-change="user" aria-label="Integrante actual">${memberOptions(cur().id)}</select><span class="hint">Cambiá de integrante para simular a otra persona.</span></div>
      <div class="slots">${AREAS.map(a => slotCard(ev, a)).join('')}</div>
      ${isCoord() ? `<button class="btn btn-danger btn-sm btn-block" data-action="delete-event" data-id="${ev.id}" style="margin-top:1rem">${icon('trash')} Eliminar evento</button>` : ''}
    </div>
    <div class="dialog-foot"><button class="btn btn-ghost" data-route="mis-turnos">Mis turnos</button><button class="btn btn-primary" data-action="close-modal">Listo</button></div>` };
}

function modalNewEvent(prefill = {}) {
  const d = prefill.date || toISO(new Date(Date.now() + 14 * 864e5));
  const caps = prefill.caps || { barra: 2, sonido: 1, luces: 1, puerta: 2 };
  return { size: 'md', html: `
    <div class="dialog-head"><div><div class="mono hint" style="letter-spacing:.12em;color:var(--cyan)">${prefill.fromRequest ? 'DESDE SOLICITUD DE RESERVA' : 'NUEVO EVENTO'}</div><h2 id="dlg-title">Crear evento</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <form data-form="new-event" novalidate><div class="dialog-body"><div class="form-grid">
      <div class="field full"><label for="f-title">Nombre del evento</label><input id="f-title" name="title" required maxlength="80" value="${esc(prefill.title || '')}" placeholder="Ej: Noche de Folklore"></div>
      <div class="field"><label for="f-date">Fecha</label><input id="f-date" name="date" type="date" required value="${esc(d)}"></div>
      <div class="field"><label for="f-time">Hora</label><input id="f-time" name="time" type="time" required value="${esc(prefill.time || '21:00')}"></div>
      <div class="field"><label for="f-type">Tipo de actividad</label><select id="f-type" name="type">${EVENT_TYPES.map(t => `<option ${t === (prefill.type || 'Música') ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="field full"><label for="f-desc">Descripción</label><textarea id="f-desc" name="desc" maxlength="400" placeholder="Contá de qué se trata el evento">${esc(prefill.desc || '')}</textarea></div>
      <fieldset class="fieldset"><legend>Puestos de trabajo (cupos por área)</legend><div class="cupos">${AREAS.map(a => `<div class="field" style="--area:${a.color}"><label for="f-${a.id}">${icon(a.icon)} ${a.name}</label><input id="f-${a.id}" name="cap_${a.id}" type="number" min="0" max="12" value="${caps[a.id]}"></div>`).join('')}</div>
        <p class="hint" style="margin-top:.5rem">Al guardar se generan automáticamente los puestos y el evento aparece en el calendario.</p></fieldset>
      <p class="form-error" hidden></p></div></div>
    <div class="dialog-foot"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button type="submit" class="btn btn-primary">${icon('check')} Guardar evento</button></div></form>`, };
}

function modalProduct() {
  return { size: 'sm', html: `
    <div class="dialog-head"><div><h2 id="dlg-title">Nuevo producto</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <form data-form="product" novalidate><div class="dialog-body"><div class="form-grid" style="grid-template-columns:1fr 1fr">
      <div class="field full"><label for="p-name">Nombre</label><input id="p-name" name="name" required maxlength="50" placeholder="Ej: Limones"></div>
      <div class="field"><label for="p-qty">Cantidad inicial</label><input id="p-qty" name="qty" type="number" min="0" value="10"></div>
      <div class="field"><label for="p-unit">Unidad</label><input id="p-unit" name="unit" maxlength="20" value="unidades"></div>
      <div class="field full"><label for="p-min">Stock mínimo (alerta de stock bajo)</label><input id="p-min" name="min" type="number" min="0" value="5"></div>
      <p class="form-error" hidden></p></div></div>
    <div class="dialog-foot"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button type="submit" class="btn btn-primary">${icon('check')} Agregar</button></div></form>` };
}

function modalRequest(id) {
  const r = state.requests.find(x => x.id === id); if (!r) return null;
  const [tone, label] = REQ_STATUS[r.status];
  return { size: 'md', html: `
    <div class="dialog-head"><div><span class="chip ${tone}">${label}</span><h2 id="dlg-title" style="margin-top:.4rem">${esc(r.artist)}</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <div class="dialog-body"><dl class="kv"><dt>Contacto</dt><dd>${esc(r.email)}</dd><dt>Tipo de evento</dt><dd>${esc(r.type)}</dd><dt>Fecha solicitada</dt><dd>${fmtLong(r.date)}</dd><dt>Horario</dt><dd>${esc(r.time)} hs</dd><dt>Descripción</dt><dd>${esc(r.desc || '—')}</dd><dt>Necesidades técnicas</dt><dd>${esc(r.tech || '—')}</dd><dt>Recibida por</dt><dd>${esc(r.source)}</dd></dl></div>
    <div class="dialog-foot"><button class="btn btn-ghost" data-action="close-modal">Cerrar</button>
      ${isCoord() && r.status === 'pendiente' ? `<button class="btn btn-danger" data-action="req-reject" data-id="${r.id}">${icon('x')} Rechazar</button><button class="btn btn-green" data-action="req-approve" data-id="${r.id}">${icon('check')} Aprobar</button>` : ''}
      ${isCoord() && r.status === 'aprobada' ? `<button class="btn btn-cyan" data-action="req-convert" data-id="${r.id}">${icon('calendar')} Convertir en evento</button>` : ''}</div>` };
}

function modalOffer(id) {
  const r = state.requests.find(x => x.id === id); if (!r) return null;
  return { size: 'sm', html: `
    <div class="dialog-head"><div><span class="chip ok">${icon('check')} Solicitud aprobada</span><h2 id="dlg-title" style="margin-top:.5rem">¿Convertir en evento?</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <div class="dialog-body"><p class="muted">La propuesta de <b style="color:#fff">${esc(r.artist)}</b> para el ${fmtLong(r.date)} puede cargarse ahora en el calendario, con sus puestos de trabajo listos para que el equipo se postule.</p></div>
    <div class="dialog-foot"><button class="btn btn-ghost" data-action="close-modal">Más tarde</button><button class="btn btn-primary" data-action="req-convert" data-id="${r.id}">${icon('calendar')} Crear evento</button></div>` };
}

function modalConfirm(m) {
  return { size: 'sm', html: `
    <div class="dialog-head"><div><h2 id="dlg-title">${esc(m.title)}</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <div class="dialog-body"><p class="muted">${esc(m.msg)}</p></div>
    <div class="dialog-foot"><button class="btn btn-ghost" data-action="close-modal">Cancelar</button><button class="btn btn-danger" data-action="confirm-yes">${esc(m.yes)}</button></div>` };
}

function modalMore() {
  const tiles = MORE_ROUTES.map(id => { const r = ROUTES.find(x => x.id === id); const b = navBadge(id); return `<button class="tile ${id === 'problema' ? 'wide' : ''}" data-route="${id}">${icon(r.icon)}<span>${esc(r.label)}</span>${b ? `<i class="badge">${b}</i>` : ''}</button>`; }).join('');
  return { size: '', html: `
    <div class="dialog-head"><h2 id="dlg-title">Más secciones</h2><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <div class="dialog-body"><div class="tiles">${tiles}</div></div>` };
}

function modalProfile() {
  const me = cur();
  return { size: '', html: `
    <div class="dialog-head"><div class="profile-head">${avatar(me, 'lg')}<div><h2 id="dlg-title">${esc(me.name)}</h2><span class="chip cyan">${esc(me.role)}</span></div></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <div class="dialog-body">
      <div class="field" style="margin-bottom:.4rem"><label for="pf-user">${isCoord() ? 'Cuenta de coordinación' : 'Integrante'} (demostrativo, sin contraseña)</label><select id="pf-user" data-change="user">${memberOptions(me.id)}</select></div>
      <div class="setting"><div>Vista<small>Para cambiar de vista, cerrá sesión</small></div><span class="chip ${isCoord() ? 'pink' : 'cyan'}">${isCoord() ? 'Coordinación' : 'Integrante'}</span></div>
      <div class="setting"><div>Apariencia<small>Modo ${theme === 'dark' ? 'oscuro' : 'claro'} activado</small></div><button class="btn btn-ghost btn-sm" data-action="toggle-theme">${icon(theme === 'dark' ? 'sun' : 'moon')} Modo ${theme === 'dark' ? 'claro' : 'oscuro'}</button></div>
      <div class="setting"><div>Datos de la demo<small>Vuelve a los datos iniciales</small></div><button class="btn btn-ghost btn-sm" data-action="reset-demo">${icon('refresh')} Restablecer</button></div>
      <button class="btn btn-danger btn-block" data-action="logout" style="margin-top:1rem">${icon('logout')} Cerrar sesión</button>
    </div>` };
}

function modalReserva() {
  return { size: '', html: `
    <div class="dialog-head"><div><div class="mono hint" style="letter-spacing:.12em;color:var(--cyan)">FORMULARIO EXTERNO (DEMO)</div><h2 id="dlg-title">Solicitar una fecha</h2></div><button class="icon-btn" data-action="close-modal" aria-label="Cerrar">${icon('x')}</button></div>
    <form data-form="reserva" novalidate><div class="dialog-body"><div class="form-grid">
      <div class="field"><label for="r-artist">Nombre del artista o colectivo</label><input id="r-artist" name="artist" required maxlength="80" placeholder="Ej: Las Chicas del Fondo"></div>
      <div class="field"><label for="r-email">Correo de contacto</label><input id="r-email" name="email" type="email" inputmode="email" required placeholder="contacto@ejemplo.com"></div>
      <div class="field"><label for="r-type">Tipo de evento</label><select id="r-type" name="type">${EVENT_TYPES.map(t => `<option>${t}</option>`).join('')}</select></div>
      <div class="field"><label for="r-date">Fecha solicitada</label><input id="r-date" name="date" type="date" min="${todayISO()}" required></div>
      <div class="field"><label for="r-time">Horario</label><input id="r-time" name="time" type="time" value="21:00" required></div>
      <div class="field"><label for="r-desc">Descripción</label><textarea id="r-desc" name="desc" maxlength="400" placeholder="Contanos de qué se trata la propuesta"></textarea></div>
      <div class="field"><label for="r-tech">Necesidades técnicas</label><textarea id="r-tech" name="tech" maxlength="300" placeholder="Micrófonos, backline, proyector…"></textarea></div>
      <p class="form-error" hidden></p></div></div>
    <div class="dialog-foot"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancelar</button><button type="submit" class="btn btn-primary">${icon('send')} Enviar</button></div></form>` };
}

function renderModal() {
  const root = $('#modal-root'); if (!root) return;
  let def = null;
  const m = ui.modal;
  if (m) {
    if (m.kind === 'event') def = modalEvent(m.id);
    else if (m.kind === 'new-event') def = modalNewEvent(m.prefill);
    else if (m.kind === 'product') def = modalProduct();
    else if (m.kind === 'request') def = modalRequest(m.id);
    else if (m.kind === 'offer') def = modalOffer(m.id);
    else if (m.kind === 'confirm') def = modalConfirm(m);
    else if (m.kind === 'more') def = modalMore();
    else if (m.kind === 'profile') def = modalProfile();
    else if (m.kind === 'reserva') def = modalReserva();
    if (!def) ui.modal = null;
  }
  document.body.classList.toggle('modal-open', !!ui.modal);
  if (!ui.modal) { root.innerHTML = ''; return; }
  const sameKind = root.dataset.kind === ui.modal.kind && root.dataset.sig === (ui.modal.id || '');
  // Los formularios no se vuelven a dibujar si ya están abiertos (evita perder lo escrito)
  const live = ['event', 'request', 'profile'].includes(ui.modal.kind);
  if (sameKind && !live) return;
  const prevBody = sameKind ? $('.dialog-body', root) : null;
  const keepScroll = prevBody ? prevBody.scrollTop : 0;
  root.dataset.kind = ui.modal.kind; root.dataset.sig = ui.modal.id || '';
  root.innerHTML = `<div class="overlay" data-action="backdrop"><div class="dialog ${def.size}" role="dialog" aria-modal="true" aria-labelledby="dlg-title" tabindex="-1">${def.html}</div></div>`;
  const dlg = $('.dialog', root);
  if (sameKind) { dlg.style.animation = 'none'; root.firstElementChild.style.animation = 'none'; const b = $('.dialog-body', dlg); if (b) b.scrollTop = keepScroll; }
  else { const first = ui.modal.kind === 'new-event' || ui.modal.kind === 'product' || ui.modal.kind === 'reserva' ? $('input:not([type=hidden])', dlg) : null; (first || dlg).focus({ preventScroll: true }); }
}
function openModal(m) { ui.modal = m; const root = $('#modal-root'); if (root) { delete root.dataset.kind; delete root.dataset.sig; } renderModal(); }
function closeModal() { ui.modal = null; renderModal(); const root = $('#modal-root'); if (root) { delete root.dataset.kind; delete root.dataset.sig; } }

/* ----------------------------------------------------------
   13. RENDER GLOBAL
   ---------------------------------------------------------- */
function render() {
  const app = $('#app');
  const prevView = $('#view');
  const sy = prevView ? prevView.scrollTop : 0;
  if (!ui.entered) { app.innerHTML = welcomeHTML(); renderModal(); return; }
  const changed = ui.routeChanged;
  app.innerHTML = shellHTML();
  const v = $('#view'); if (v) v.scrollTop = changed ? 0 : sy;
  ui.routeChanged = false;
  // Efecto "bump" en los indicadores del dashboard cuando cambian
  document.querySelectorAll('[data-kpi]').forEach(el => {
    const k = el.dataset.kpi; const val = el.textContent;
    if (k in ui.lastKpi && ui.lastKpi[k] !== val) el.classList.add('bump');
    ui.lastKpi[k] = val;
  });
  renderModal();
}
function go(route) {
  if (!ROUTES.some(r => r.id === route)) route = 'inicio';
  ui.route = route; ui.routeChanged = true;
  if (location.hash !== '#' + route) { try { history.replaceState(null, '', '#' + route); } catch (e) { /* file:// restringido */ } }
  closeModalSilent(); render();
}
function closeModalSilent() { ui.modal = null; document.body.classList.remove('modal-open'); const r = $('#modal-root'); if (r) { r.innerHTML = ''; delete r.dataset.kind; delete r.dataset.sig; } }

/* ----------------------------------------------------------
   14. EVENTOS DE INTERFAZ (delegación)
   ---------------------------------------------------------- */
const H = {
  'pick-user': t => { state.session.userId = t.dataset.id; syncRole(); save(); render(); },
  'set-role': t => { pickRole(t.dataset.role); render(); },
  enter: () => { ui.entered = true; ui.lastKpi = {}; const h = (location.hash || '').replace('#', ''); ui.route = ROUTES.some(r => r.id === h) ? h : 'inicio'; ui.routeChanged = true; render(); },
  'toggle-theme': () => { theme = theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignorar */ } applyTheme(); render(); },
  logout: () => { ui.entered = false; closeModalSilent(); render(); },
  'open-more': () => openModal({ kind: 'more' }),
  'open-profile': () => openModal({ kind: 'profile' }),
  'new-request': () => openModal({ kind: 'reserva' }),
  'cal-day': t => { ui.calSel = ui.calSel === t.dataset.date ? null : t.dataset.date; render(); },
  'open-event': t => { openModal({ kind: 'event', id: t.dataset.id }); },
  'close-modal': () => closeModal(),
  backdrop: (t, e) => { if (e.target === t) closeModal(); },
  take: t => { takeShift(t.dataset.ev, t.dataset.area); render(); },
  cancel: t => { cancelShift(t.dataset.ev, t.dataset.area); render(); },
  cap: t => { changeCap(t.dataset.ev, t.dataset.area, parseInt(t.dataset.d, 10)); render(); },
  'first-incomplete': () => { const ev = upcoming().find(e => !evStats(e).complete); if (ev) openModal({ kind: 'event', id: ev.id }); else toast('ok', '¡Todo cubierto!', 'No hay puestos pendientes en los próximos eventos.'); },
  'new-event': () => openModal({ kind: 'new-event', prefill: {} }),
  'delete-event': t => { const ev = eventById(t.dataset.id); if (!ev) return; ui.modal = { kind: 'confirm', title: 'Eliminar evento', msg: `Se va a eliminar "${ev.title}" y se liberarán todos sus turnos. Esta acción no se puede deshacer.`, yes: 'Sí, eliminar', fn: () => { state.events = state.events.filter(e => e.id !== ev.id); delete state.attendance[ev.id]; save(); toast('info', 'Evento eliminado', ev.title); } }; const r = $('#modal-root'); delete r.dataset.kind; renderModal(); },
  'confirm-yes': () => { const fn = ui.modal && ui.modal.fn; closeModal(); if (fn) fn(); render(); },
  'cal-prev': () => { ui.calSel = null; const c = ui.calMonth; const d = new Date(c.y, c.m - 1, 1); ui.calMonth = { y: d.getFullYear(), m: d.getMonth() }; render(); },
  'cal-next': () => { ui.calSel = null; const c = ui.calMonth; const d = new Date(c.y, c.m + 1, 1); ui.calMonth = { y: d.getFullYear(), m: d.getMonth() }; render(); },
  'cal-today': () => { const d = new Date(); ui.calMonth = { y: d.getFullYear(), m: d.getMonth() }; ui.calSel = todayISO(); render(); },
  'cal-mode': t => { ui.calMode = t.dataset.mode; render(); },
  'cov-filter': t => { ui.covFilter = t.dataset.f; render(); },
  'ev-filter': t => { ui.evFilter = t.dataset.type; render(); },
  'att-mark': t => { const id = ui.attEvent; if (!isCoord() || !id) return; const a = (state.attendance[id] = state.attendance[id] || {}); a[t.dataset.uid] = a[t.dataset.uid] === t.dataset.s ? null : t.dataset.s; save(); render(); },
  'att-all': () => { const ev = eventById(ui.attEvent); if (!ev) return; const a = (state.attendance[ev.id] = state.attendance[ev.id] || {}); AREAS.forEach(ar => ev.slots[ar.id].people.forEach(u => { a[u] = 'presente'; })); save(); toast('ok', 'Asistencia registrada', 'Todos marcados como presentes.'); render(); },
  'inv-inc': t => { const p = state.inventory.find(x => x.id === t.dataset.id); if (p) { p.qty++; save(); render(); } },
  'inv-dec': t => { const p = state.inventory.find(x => x.id === t.dataset.id); if (p && p.qty > 0) { p.qty--; save(); render(); } },
  'new-product': () => openModal({ kind: 'product' }),
  'req-view': t => openModal({ kind: 'request', id: t.dataset.id }),
  'req-approve': t => { const r = state.requests.find(x => x.id === t.dataset.id); if (!r || r.status !== 'pendiente') return; r.status = 'aprobada'; save(); toast('ok', 'Solicitud aprobada', r.artist); render(); openModal({ kind: 'offer', id: r.id }); },
  'req-reject': t => { const r = state.requests.find(x => x.id === t.dataset.id); if (!r || r.status !== 'pendiente') return; r.status = 'rechazada'; save(); toast('info', 'Solicitud rechazada', r.artist); closeModalSilent(); render(); },
  'req-convert': t => { const r = state.requests.find(x => x.id === t.dataset.id); if (!r) return; openModal({ kind: 'new-event', prefill: { title: r.artist, date: r.date, time: r.time, type: r.type, desc: [r.desc, r.tech ? 'Necesidades técnicas: ' + r.tech : ''].filter(Boolean).join(' '), fromRequest: r.id } }); },
  'reset-demo': () => { ui.modal = { kind: 'confirm', title: 'Restablecer demo', msg: 'Se van a borrar los cambios y volver a los datos iniciales (con fechas próximas a hoy).', yes: 'Sí, restablecer', fn: () => { const s = state.session; state = buildSeed(); state.session = s; save(); ui.lastKpi = {}; ui.calMonth = { y: new Date().getFullYear(), m: new Date().getMonth() }; ui.attEvent = null; toast('ok', 'Demo restablecida', 'Datos iniciales recuperados.'); } }; const r = $('#modal-root'); delete r.dataset.kind; renderModal(); },
};

document.addEventListener('click', e => {
  // Gana el elemento interactivo más cercano al clic (ruta o acción)
  const el = e.target.closest('[data-route],[data-action]');
  if (!el || el.disabled) return;
  if (el.dataset.route) { e.preventDefault(); go(el.dataset.route); return; }
  // El fondo del modal solo reacciona si el clic fue directamente sobre él (no sobre el contenido)
  if (el.dataset.action === 'backdrop' && e.target !== el) return;
  const fn = H[el.dataset.action];
  if (fn) { e.preventDefault(); fn(el, e); }
});

document.addEventListener('change', e => {
  const t = e.target.closest('[data-change]'); if (!t) return;
  if (t.dataset.change === 'user') { state.session.userId = t.value; syncRole(); save(); render(); }
  if (t.dataset.change === 'att-event') { ui.attEvent = t.value; render(); }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && ui.modal) closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role=button][data-action]')) { e.preventDefault(); e.target.click(); }
});

document.addEventListener('submit', e => {
  const form = e.target.closest('form[data-form]'); if (!form) return;
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(form).entries());
  const err = form.querySelector('.form-error');
  const fail = msg => { if (err) { err.textContent = msg; err.hidden = false; } };

  if (form.dataset.form === 'new-event') {
    const title = (fd.title || '').trim();
    if (!title) return fail('Poné un nombre para el evento.');
    if (!fd.date) return fail('Elegí una fecha.');
    if (!fd.time) return fail('Elegí un horario.');
    const slots = {}; let total = 0;
    AREAS.forEach(a => { const n = Math.max(0, Math.min(12, parseInt(fd['cap_' + a.id], 10) || 0)); slots[a.id] = { cap: n, people: [] }; total += n; });
    if (total < 1) return fail('El evento necesita al menos un puesto de trabajo.');
    const id = 'e' + (++state.counters.ev);
    const ev = { id, title, date: fd.date, time: fd.time, type: fd.type, desc: (fd.desc || '').trim(), slots };
    state.events.push(ev);
    const prefill = ui.modal && ui.modal.prefill;
    if (prefill && prefill.fromRequest) { const r = state.requests.find(x => x.id === prefill.fromRequest); if (r) { r.status = 'convertida'; r.eventId = id; } }
    const d = fromISO(ev.date); ui.calMonth = { y: d.getFullYear(), m: d.getMonth() }; ui.calSel = ev.date;
    save(); closeModal(); toast('ok', 'Evento creado', `"${title}" ya figura en el calendario y en el listado.`); render();
  }

  if (form.dataset.form === 'product') {
    const name = (fd.name || '').trim(); if (!name) return fail('Poné un nombre para el producto.');
    state.inventory.push({ id: 'p' + (++state.counters.prod), name, qty: Math.max(0, parseInt(fd.qty, 10) || 0), unit: (fd.unit || 'unidades').trim() || 'unidades', min: Math.max(0, parseInt(fd.min, 10) || 0) });
    save(); closeModal(); toast('ok', 'Producto agregado', name); render();
  }

  if (form.dataset.form === 'reserva') {
    const artist = (fd.artist || '').trim();
    if (!artist) return fail('Contanos el nombre del artista o colectivo.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fd.email || '')) return fail('Ingresá un correo de contacto válido.');
    if (!fd.date) return fail('Elegí la fecha solicitada.');
    state.requests.push({ id: 'r' + (++state.counters.req), artist, email: fd.email.trim(), type: fd.type, date: fd.date, time: fd.time || '21:00', desc: (fd.desc || '').trim(), tech: (fd.tech || '').trim(), status: 'pendiente', created: todayISO(), source: 'Formulario del perfil', eventId: null });
    save(); closeModal(); toast('ok', 'Solicitud enviada', 'Quedó como "Solicitud pendiente" (simulación local).'); render();
  }
});


/* Gesto: arrastrar la cabecera de una hoja hacia abajo para cerrarla */
let drag = null;
document.addEventListener('touchstart', e => {
  const h = e.target.closest('.dialog-head'); if (!h) return;
  drag = { y: e.touches[0].clientY, dlg: h.closest('.dialog'), dy: 0 };
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!drag) return;
  drag.dy = Math.max(0, e.touches[0].clientY - drag.y);
  drag.dlg.style.transition = 'none'; drag.dlg.style.transform = `translateY(${drag.dy}px)`;
}, { passive: true });
document.addEventListener('touchend', () => {
  if (!drag) return;
  const { dlg, dy } = drag; drag = null;
  if (dy > 110) closeModal();
  else { dlg.style.transition = 'transform .2s'; dlg.style.transform = ''; }
});

window.addEventListener('hashchange', () => {
  if (!ui.entered) return;
  const h = location.hash.replace('#', '');
  if (ROUTES.some(r => r.id === h) && h !== ui.route) go(h);
});

/* ----------------------------------------------------------
   15. ARRANQUE
   ---------------------------------------------------------- */
syncRole();
render();
// Pequeña ayuda para depurar / demostrar desde la consola del navegador
window.CasaJiron = { get state() { return state; }, reset() { state = buildSeed(); save(); render(); } };
})();
