// ===== Corazón 3D formado por tulipanes y lirios rosados =====
const canvas = document.getElementById("escena");
const ctx = canvas.getContext("2d");

let W, H, DPR, ESCALA;
function redimensionar() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ESCALA = Math.min(W, H) / 42; // tamaño del corazón en pantalla
}
redimensionar();
window.addEventListener("resize", redimensionar);

// ---------- Dibujo de las flores (se pintan una vez en sprites) ----------
const SPRITE = 128;        // tamaño del sprite en píxeles
const UNIDAD = 56;         // radio de la flor dentro del sprite

function nuevoSprite(dibujar) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d");
  g.translate(SPRITE / 2, SPRITE / 2);
  g.scale(UNIDAD, UNIDAD);
  dibujar(g);
  return c;
}

// Tulipán visto de lado: tallo corto, dos pétalos traseros y uno delantero
function dibujarTulipan(g, h, luz) {
  // tallo y hoja
  g.strokeStyle = "hsl(120, 45%, 32%)";
  g.lineWidth = 0.09;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(0, 0.45);
  g.quadraticCurveTo(0.04, 0.75, 0, 1);
  g.stroke();
  g.fillStyle = "hsl(115, 45%, 36%)";
  g.beginPath();
  g.moveTo(0, 0.95);
  g.quadraticCurveTo(0.35, 0.8, 0.42, 0.45);
  g.quadraticCurveTo(0.15, 0.6, 0, 0.95);
  g.fill();

  // pétalos traseros (más oscuros)
  g.fillStyle = `hsl(${h}, 75%, ${luz - 18}%)`;
  for (const lado of [-1, 1]) {
    g.beginPath();
    g.moveTo(0, 0.5);
    g.bezierCurveTo(lado * 0.62, 0.42, lado * 0.62, -0.25, lado * 0.42, -0.72);
    g.bezierCurveTo(lado * 0.28, -0.4, lado * 0.1, -0.3, 0, -0.2);
    g.closePath();
    g.fill();
  }

  // pétalo delantero con degradado
  const grad = g.createLinearGradient(0, -0.65, 0, 0.55);
  grad.addColorStop(0, `hsl(${h}, 90%, ${Math.min(luz + 15, 94)}%)`);
  grad.addColorStop(0.6, `hsl(${h}, 85%, ${luz}%)`);
  grad.addColorStop(1, `hsl(${h - 8}, 75%, ${luz - 20}%)`);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 0.55);
  g.bezierCurveTo(-0.48, 0.5, -0.42, -0.3, 0, -0.66);
  g.bezierCurveTo(0.42, -0.3, 0.48, 0.5, 0, 0.55);
  g.fill();

  // brillo suave en el centro del pétalo
  g.strokeStyle = `hsla(${h}, 100%, 95%, 0.45)`;
  g.lineWidth = 0.035;
  g.beginPath();
  g.moveTo(0, 0.4);
  g.quadraticCurveTo(-0.05, -0.1, 0, -0.5);
  g.stroke();
}

// Lirio visto de frente: seis pétalos en punta, motas y estambres
function petaloLirio(g) {
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(0.26, -0.25, 0.2, -0.72, 0, -0.98);
  g.bezierCurveTo(-0.2, -0.72, -0.26, -0.25, 0, 0);
  g.fill();
}

function dibujarLirio(g, h, luz) {
  // tres pétalos traseros
  g.fillStyle = `hsl(${h}, 70%, ${luz - 15}%)`;
  for (let i = 0; i < 3; i++) {
    g.save();
    g.rotate((i / 3) * Math.PI * 2 + Math.PI / 3);
    petaloLirio(g);
    g.restore();
  }

  // tres pétalos delanteros con degradado del centro hacia la punta
  for (let i = 0; i < 3; i++) {
    g.save();
    g.rotate((i / 3) * Math.PI * 2);
    const grad = g.createLinearGradient(0, 0, 0, -0.98);
    grad.addColorStop(0, `hsl(${h - 10}, 85%, ${luz - 15}%)`);
    grad.addColorStop(0.45, `hsl(${h}, 90%, ${luz}%)`);
    grad.addColorStop(1, `hsl(${h}, 90%, ${Math.min(luz + 16, 95)}%)`);
    g.fillStyle = grad;
    petaloLirio(g);

    // línea central clara
    g.strokeStyle = "hsla(0, 0%, 100%, 0.5)";
    g.lineWidth = 0.03;
    g.beginPath();
    g.moveTo(0, -0.1);
    g.lineTo(0, -0.75);
    g.stroke();

    // motitas
    g.fillStyle = `hsl(${h - 15}, 70%, ${luz - 35}%)`;
    for (const [x, y] of [[-0.06, -0.22], [0.07, -0.3], [-0.05, -0.4], [0.05, -0.17]]) {
      g.beginPath();
      g.arc(x, y, 0.022, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  // centro
  const centro = g.createRadialGradient(0, 0, 0, 0, 0, 0.22);
  centro.addColorStop(0, "hsla(70, 80%, 75%, 0.9)");
  centro.addColorStop(1, "hsla(70, 80%, 75%, 0)");
  g.fillStyle = centro;
  g.beginPath();
  g.arc(0, 0, 0.22, 0, Math.PI * 2);
  g.fill();

  // estambres
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const r = 0.42 + (i % 2) * 0.08;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    g.strokeStyle = "hsla(80, 50%, 85%, 0.9)";
    g.lineWidth = 0.022;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(x, y);
    g.stroke();
    g.fillStyle = "hsl(20, 70%, 35%)";
    g.beginPath();
    g.ellipse(x, y, 0.05, 0.025, a, 0, Math.PI * 2);
    g.fill();
  }
}

// Varias versiones de cada flor en distintos rosados
const TONOS = [
  [330, 70], [340, 75], [322, 68], [348, 78], [335, 85], [318, 62], [345, 88],
];
const TULIPANES = TONOS.map(([h, l]) => nuevoSprite((g) => dibujarTulipan(g, h, l)));
const LIRIOS = TONOS.map(([h, l]) => nuevoSprite((g) => dibujarLirio(g, h, l)));

// ---------- Punto aleatorio sobre un corazón 3D ----------
function puntoCorazon() {
  const t = Math.random() * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

  // profundidad: capas que se encogen hacia el frente y atrás (forma "inflada")
  const zn = Math.random() * 2 - 1;
  const k = Math.sqrt(1 - zn * zn);

  // casi todas en la superficie, unas pocas rellenan el interior
  const r = Math.random() < 0.9 ? 0.85 + Math.random() * 0.15 : Math.sqrt(Math.random());

  return { x: x * k * r, y: -y * k * r, z: zn * 8 * r };
}

// ---------- Crear flores ----------
const N = W < 700 ? 550 : 950;
const particulas = [];

function posicionLejana() {
  const a = Math.random() * Math.PI * 2;
  const b = Math.acos(Math.random() * 2 - 1);
  const d = 60 + Math.random() * 80;
  return {
    x: Math.sin(b) * Math.cos(a) * d,
    y: Math.sin(b) * Math.sin(a) * d,
    z: Math.cos(b) * d,
  };
}

for (let i = 0; i < N; i++) {
  const destino = puntoCorazon();
  const inicio = posicionLejana();
  const esTulipan = Math.random() < 0.5;
  const lista = esTulipan ? TULIPANES : LIRIOS;
  particulas.push({
    x: inicio.x, y: inicio.y, z: inicio.z,
    vx: 0, vy: 0, vz: 0,
    tx: destino.x, ty: destino.y, tz: destino.z,
    sprite: lista[(Math.random() * lista.length) | 0],
    esTulipan,
    tam: (esTulipan ? 0.75 : 0.85) + Math.random() * 0.45,
    desvio: (Math.random() - 0.5) * 0.9,   // pequeña inclinación propia
    fase: Math.random() * Math.PI * 2,     // para el balanceo
    giroLirio: Math.random() * Math.PI * 2,
    retraso: Math.random() * 2.5,          // segundos antes de empezar a volar
  });
}

// ---------- Estrellas de fondo ----------
const estrellas = Array.from({ length: 160 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: Math.random() * 1.2 + 0.2,
  f: Math.random() * Math.PI * 2,
}));

// ---------- Estado / interacción ----------
let modo = "formar"; // "formar" | "explotar"
let tiempoModo = 0;
let rotY = 0, rotX = 0.15;
let velRotY = 0.006;
let arrastrando = false, ultX = 0, ultY = 0, movido = 0;

function explotar() {
  modo = "explotar";
  tiempoModo = 0;
  for (const p of particulas) {
    const fuerza = 1.5 + Math.random() * 2.5;
    const len = Math.hypot(p.x, p.y, p.z) || 1;
    p.vx += (p.x / len + (Math.random() - 0.5)) * fuerza;
    p.vy += (p.y / len + (Math.random() - 0.5)) * fuerza;
    p.vz += (p.z / len + (Math.random() - 0.5)) * fuerza;
    p.retraso = Math.random() * 0.8;
  }
}

function inicioArrastre(x, y) { arrastrando = true; ultX = x; ultY = y; movido = 0; }
function moverArrastre(x, y) {
  if (!arrastrando) return;
  const dx = x - ultX, dy = y - ultY;
  movido += Math.abs(dx) + Math.abs(dy);
  rotY += dx * 0.008;
  rotX = Math.max(-1, Math.min(1, rotX + dy * 0.008));
  velRotY = dx * 0.002;
  ultX = x; ultY = y;
}
function finArrastre() {
  if (arrastrando && movido < 6) explotar(); // fue un clic, no un arrastre
  arrastrando = false;
}

canvas.addEventListener("mousedown", (e) => inicioArrastre(e.clientX, e.clientY));
window.addEventListener("mousemove", (e) => moverArrastre(e.clientX, e.clientY));
window.addEventListener("mouseup", finArrastre);
canvas.addEventListener("touchstart", (e) => { const t = e.touches[0]; inicioArrastre(t.clientX, t.clientY); }, { passive: true });
canvas.addEventListener("touchmove", (e) => { const t = e.touches[0]; moverArrastre(t.clientX, t.clientY); }, { passive: true });
canvas.addEventListener("touchend", finArrastre);

// Latido: doble pulso tipo "lub-dub"
function latido(t) {
  const p = (t % 1.2) / 1.2;
  return 1 + 0.06 * Math.exp(-(((p - 0.1) / 0.05) ** 2)) + 0.04 * Math.exp(-(((p - 0.32) / 0.06) ** 2));
}

// ---------- Bucle principal ----------
const DIST_CAMARA = 70;
let anterior = performance.now();
let tiempo = 0;
const visibles = [];

function animar(ahora) {
  const dt = Math.min((ahora - anterior) / 1000, 0.05);
  anterior = ahora;
  tiempo += dt;
  tiempoModo += dt;

  // cambio de modo
  if (modo === "explotar" && tiempoModo > 1.4) { modo = "formar"; tiempoModo = 0; }
  if (modo === "formar" && tiempoModo > 14) explotar(); // explota solo cada cierto tiempo

  // rotación
  if (!arrastrando) {
    velRotY += (0.006 - velRotY) * 0.02;
    rotY += velRotY;
    rotX += (0.15 + Math.sin(tiempo * 0.5) * 0.12 - rotX) * 0.01;
  }

  // fondo con estela suave
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(12, 1, 8, 0.45)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // estrellas
  for (const s of estrellas) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(tiempo * 1.5 + s.f));
    ctx.fillStyle = `rgba(255,220,235,${a * 0.5})`;
    ctx.beginPath();
    ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r * DPR, 0, Math.PI * 2);
    ctx.fill();
  }

  const beat = latido(tiempo);
  const cy = Math.cos(rotY), sy = Math.sin(rotY);
  const cx = Math.cos(rotX), sx = Math.sin(rotX);
  const centroX = W / 2, centroY = H / 2;

  visibles.length = 0;

  for (const p of particulas) {
    // física
    if (modo === "formar" && tiempoModo > p.retraso) {
      p.vx += (p.tx * beat - p.x) * 0.018;
      p.vy += (p.ty * beat - p.y) * 0.018;
      p.vz += (p.tz * beat - p.z) * 0.018;
      p.vx *= 0.88; p.vy *= 0.88; p.vz *= 0.88;
    } else {
      p.vx *= 0.97; p.vy *= 0.97; p.vz *= 0.97;
    }
    p.x += p.vx; p.y += p.vy; p.z += p.vz;

    // rotación 3D (eje Y y luego eje X)
    let X = p.x * cy - p.z * sy;
    let Z = p.x * sy + p.z * cy;
    let Y = p.y * cx - Z * sx;
    Z = p.y * sx + Z * cx;

    const prof = DIST_CAMARA + Z;
    if (prof < 2) continue;
    const f = DIST_CAMARA / prof;

    visibles.push({
      p,
      sx: centroX + X * ESCALA * f,
      sy: centroY + Y * ESCALA * f,
      s: p.tam * ESCALA * f,
      z: Z,
    });
  }

  // dibujar de atrás hacia adelante (las flores de adelante tapan a las de atrás)
  visibles.sort((a, b) => b.z - a.z);

  for (const v of visibles) {
    const p = v.p;
    const cercania = Math.max(0, Math.min(1, (12 - v.z) / 24)); // 0 = atrás, 1 = adelante

    // las flores "miran" hacia afuera del corazón, como en un ramo, con un leve balanceo
    let angulo = Math.atan2(v.sy - centroY, v.sx - centroX) + Math.PI / 2;
    angulo += p.desvio + Math.sin(tiempo * 1.3 + p.fase) * 0.12;
    if (!p.esTulipan) angulo = p.giroLirio + Math.sin(tiempo * 0.7 + p.fase) * 0.2;

    const esc = (v.s * DPR) / UNIDAD;
    const a = esc * Math.cos(angulo);
    const b = esc * Math.sin(angulo);
    ctx.setTransform(a, b, -b, a, v.sx * DPR, v.sy * DPR);
    ctx.globalAlpha = 0.35 + cercania * 0.65; // las de atrás se ven más oscuras
    ctx.drawImage(p.sprite, -SPRITE / 2, -SPRITE / 2);
  }

  requestAnimationFrame(animar);
}

requestAnimationFrame(animar);
