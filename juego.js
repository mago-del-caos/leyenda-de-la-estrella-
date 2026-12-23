// La Leyenda de la Estrella — motor del juego (Aracknia, Espíritu 🕷️)
// Canvas 512×352, tiles de 32 px (sprites de 16×16 escalados ×2).
// Controles: flechas o WASD para moverse · Z o Espacio para espada / hablar / avanzar texto.
// En pantalla táctil: cruceta y botón de espada.

"use strict";

const TILE = 32, COLS = 16, ROWS = 11;
const SOLIDOS = new Set(["T", "W", "R", "C"]);
const TILE_SPRITE = {
  ".": "pasto", "T": "arbol", "W": "agua", "P": "camino",
  "R": "roca", "C": "pared_casa", "D": "puerta", "F": "flores"
};

const canvas = document.getElementById("juego");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// ---------- Sprites pre-renderizados ----------
function renderSprite(nombre, voltear) {
  const mapa = SPRITES[nombre];
  const c = document.createElement("canvas");
  c.width = TILE; c.height = TILE;
  const g = c.getContext("2d");
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = mapa[y][voltear ? 15 - x : x];
      if (ch === ".") continue;
      g.fillStyle = PALETA[ch];
      g.fillRect(x * 2, y * 2, 2, 2);
    }
  }
  return c;
}
const IMG = {}, IMG_F = {};
for (const n of Object.keys(SPRITES)) { IMG[n] = renderSprite(n, false); IMG_F[n] = renderSprite(n, true); }

// ---------- Estado ----------
const H = DATOS.heroe, S = DATOS.slime, IT = DATOS.items, RG = DATOS.reglas;
let estado = "titulo";           // titulo | juego | dialogo | fin
let pantalla = ENTIDADES.inicioHeroe.pantalla;
let vida = H.vidaInicialMediosCorazones;
let corazonTomado = false;
let dialogo = null;              // { lineas: [...], alCerrar: fn|null }
let mensajeEstrella = false;

const heroe = {
  x: ENTIDADES.inicioHeroe.x * TILE, y: ENTIDADES.inicioHeroe.y * TILE,
  dir: "abajo", atacandoHasta: 0, ultimoAtaque: 0, invulnerableHasta: 0
};
let slimes = [], corazonesSuelo = [];

function tileEn(pant, cx, cy) {
  if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return "T";
  return MUNDO[pant][cy][cx];
}
function esSolido(pant, cx, cy) { return SOLIDOS.has(tileEn(pant, cx, cy)); }

// Entidades que ocupan su tile (sabio y letreros no se atraviesan)
function tileOcupado(pant, cx, cy) {
  const s = ENTIDADES.sabio;
  if (pant === s.pantalla && cx === s.x && cy === s.y) return "sabio";
  for (const l of ENTIDADES.letreros)
    if (pant === l.pantalla && cx === l.x && cy === l.y) return "letrero:" + l.texto;
  return null;
}

function cargarSlimes() {
  slimes = ENTIDADES.slimes[pantalla].map(([cx, cy]) => ({
    x: cx * TILE, y: cy * TILE, vida: S.vidaGolpesDeEspada,
    dirX: 0, dirY: 1, cambiaEn: performance.now() + 800 + Math.random() * 1200,
    heridoHasta: 0
  }));
  corazonesSuelo = [];
}
cargarSlimes();

// ---------- Entrada ----------
const teclas = {};
let ataquePulsado = false;
addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
  teclas[e.key.toLowerCase()] = true;
  if ((e.key.toLowerCase() === "z" || e.key === " ") && estado === "juego") ataquePulsado = true;
  if (estado === "titulo" || estado === "fin") { if (e.key) iniciarSiListo(); }
  else if (estado === "dialogo" && (e.key.toLowerCase() === "z" || e.key === " " || e.key === "Enter")) avanzarDialogo();
});
addEventListener("keyup", (e) => { teclas[e.key.toLowerCase()] = false; });

function bindBoton(id, key) {
  const el = document.getElementById(id);
  const on = (e) => { e.preventDefault(); teclas[key] = true; if (key === "z") { ataquePulsado = true; if (estado === "dialogo") avanzarDialogo(); else if (estado === "titulo" || estado === "fin") iniciarSiListo(); } };
  const off = (e) => { e.preventDefault(); teclas[key] = false; };
  el.addEventListener("pointerdown", on);
  el.addEventListener("pointerup", off);
  el.addEventListener("pointerleave", off);
  el.addEventListener("pointercancel", off);
}
bindBoton("btn-arriba", "arrowup"); bindBoton("btn-abajo", "arrowdown");
bindBoton("btn-izquierda", "arrowleft"); bindBoton("btn-derecha", "arrowright");
bindBoton("btn-espada", "z");
canvas.addEventListener("pointerdown", () => {
  if (estado === "titulo" || estado === "fin") iniciarSiListo();
  else if (estado === "dialogo") avanzarDialogo();
});

let iniciado = false;
function iniciarSiListo() {
  if (estado === "titulo") { estado = "juego"; iniciado = true; }
  else if (estado === "fin") reiniciar();
}
function reiniciar() {
  vida = H.vidaInicialMediosCorazones;
  pantalla = ENTIDADES.inicioHeroe.pantalla;
  heroe.x = ENTIDADES.inicioHeroe.x * TILE; heroe.y = ENTIDADES.inicioHeroe.y * TILE;
  heroe.dir = "abajo"; corazonTomado = false; mensajeEstrella = false;
  cargarSlimes(); estado = "juego";
}

// ---------- Diálogo ----------
function abrirDialogo(lineas, alCerrar) {
  dialogo = { lineas: Array.isArray(lineas) ? lineas.slice() : [lineas], alCerrar: alCerrar || null };
  estado = "dialogo";
}
function avanzarDialogo() {
  if (!dialogo) return;
  dialogo.lineas.shift();
  if (dialogo.lineas.length === 0) {
    const f = dialogo.alCerrar; dialogo = null; estado = "juego";
    if (f) f();
  }
}

// ---------- Lógica ----------
function cajaEntidad(x, y) { return { x: x + 6, y: y + 10, w: 20, h: 20 }; } // pies del personaje
function choca(nx, ny, quien) {
  const c = cajaEntidad(nx, ny);
  const x0 = Math.floor(c.x / TILE), x1 = Math.floor((c.x + c.w - 1) / TILE);
  const y0 = Math.floor(c.y / TILE), y1 = Math.floor((c.y + c.h - 1) / TILE);
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
    if (esSolido(pantalla, cx, cy)) return true;
    if (quien === "heroe" && tileOcupado(pantalla, cx, cy)) return true;
  }
  return false;
}
function frenteDelHeroe() {
  const cx = Math.floor((heroe.x + 16) / TILE), cy = Math.floor((heroe.y + 16) / TILE);
  if (heroe.dir === "arriba") return [cx, cy - 1];
  if (heroe.dir === "abajo") return [cx, cy + 1];
  if (heroe.dir === "izquierda") return [cx - 1, cy];
  return [cx + 1, cy];
}

function intentarHablar() {
  const [fx, fy] = frenteDelHeroe();
  const oc = tileOcupado(pantalla, fx, fy);
  if (oc === "sabio") { abrirDialogo(TEXTOS.sabio); return true; }
  if (oc && oc.startsWith("letrero:")) { abrirDialogo(TEXTOS.letreros[oc.slice(8)]); return true; }
  return false;
}

function atacar(ahora) {
  if (ahora - heroe.ultimoAtaque < H.enfriamientoEspadaMs) return;
  if (intentarHablar()) { heroe.ultimoAtaque = ahora; return; }
  heroe.ultimoAtaque = ahora;
  heroe.atacandoHasta = ahora + 180;
  const [fx, fy] = frenteDelHeroe();
  const hx = fx * TILE, hy = fy * TILE;
  for (const sl of slimes) {
    if (sl.vida <= 0) continue;
    if (Math.abs(sl.x - hx) < 28 && Math.abs(sl.y - hy) < 28) {
      sl.vida -= H.danoEspadaGolpes;
      sl.heridoHasta = ahora + 150;
      const dx = Math.sign(sl.x - heroe.x) || 1, dy = Math.sign(sl.y - heroe.y);
      if (!choca(sl.x + dx * 14, sl.y + dy * 14, "slime")) { sl.x += dx * 14; sl.y += dy * 14; }
      if (sl.vida <= 0 && Math.random() < IT.corazon.probabilidadAlDerrotarSlime &&
          (!IT.corazon.soloSiVidaNoLlena || vida < H.vidaMaximaMediosCorazones)) {
        corazonesSuelo.push({ x: sl.x, y: sl.y });
      }
    }
  }
  slimes = slimes.filter((sl) => sl.vida > 0);
}

function danarHeroe(ahora, desdeX, desdeY) {
  if (ahora < heroe.invulnerableHasta) return;
  vida -= S.danoAlHeroeMediosCorazones;
  heroe.invulnerableHasta = ahora + H.invulnerabilidadTrasDanoMs;
  const empuje = H.retrocesoAlRecibirDanoCasillas * TILE;
  const dx = Math.sign(heroe.x - desdeX), dy = Math.sign(heroe.y - desdeY);
  if (!choca(heroe.x + dx * empuje, heroe.y, "heroe")) heroe.x += dx * empuje;
  if (!choca(heroe.x, heroe.y + dy * empuje, "heroe")) heroe.y += dy * empuje;
  if (vida <= RG.vidaMinimaMediosCorazones) {
    pantalla = ENTIDADES.inicioHeroe.pantalla;
    heroe.x = ENTIDADES.inicioHeroe.x * TILE; heroe.y = ENTIDADES.inicioHeroe.y * TILE;
    vida = Math.round(H.vidaMaximaMediosCorazones * RG.alPerderTodaLaVida.vidaAlReaparecerFraccionDelMaximo);
    cargarSlimes();
  }
}

function cambiarPantalla(dir) {
  const destino = SALIDAS[pantalla][dir];
  if (!destino) return;
  pantalla = destino;
  if (dir === "norte") heroe.y = (ROWS - 1) * TILE - 4;
  if (dir === "sur") heroe.y = 4;
  if (dir === "oeste") heroe.x = (COLS - 1) * TILE - 4;
  if (dir === "este") heroe.x = 4;
  cargarSlimes(); // los enemigos reaparecen al cambiar de pantalla (reglas de Salamans)
}

function actualizar(dt, ahora) {
  if (estado !== "juego") return;
  const vel = H.velocidadCasillasPorSegundo * TILE * dt;
  let mx = 0, my = 0;
  if (teclas["arrowup"] || teclas["w"]) { my = -1; heroe.dir = "arriba"; }
  else if (teclas["arrowdown"] || teclas["s"]) { my = 1; heroe.dir = "abajo"; }
  else if (teclas["arrowleft"] || teclas["a"]) { mx = -1; heroe.dir = "izquierda"; }
  else if (teclas["arrowright"] || teclas["d"]) { mx = 1; heroe.dir = "derecha"; }
  if (mx && !choca(heroe.x + mx * vel, heroe.y, "heroe")) heroe.x += mx * vel;
  if (my && !choca(heroe.x, heroe.y + my * vel, "heroe")) heroe.y += my * vel;

  // Salidas por los bordes
  if (heroe.x < -8) { if (SALIDAS[pantalla].oeste) cambiarPantalla("oeste"); else heroe.x = -8; }
  if (heroe.x > COLS * TILE - 24) { if (SALIDAS[pantalla].este) cambiarPantalla("este"); else heroe.x = COLS * TILE - 24; }
  if (heroe.y < -8) { if (SALIDAS[pantalla].norte) cambiarPantalla("norte"); else heroe.y = -8; }
  if (heroe.y > ROWS * TILE - 24) { if (SALIDAS[pantalla].sur) cambiarPantalla("sur"); else heroe.y = ROWS * TILE - 24; }

  if (ataquePulsado) { ataquePulsado = false; atacar(ahora); }

  // Slimes
  const vSlime = S.velocidadCasillasPorSegundo * TILE * dt;
  for (const sl of slimes) {
    if (ahora > sl.cambiaEn) {
      sl.cambiaEn = ahora + 800 + Math.random() * 1200;
      const dHeroe = Math.hypot(heroe.x - sl.x, heroe.y - sl.y);
      if (dHeroe < TILE * 2.5) { sl.dirX = Math.sign(heroe.x - sl.x); sl.dirY = Math.sign(heroe.y - sl.y); if (Math.abs(heroe.x - sl.x) > Math.abs(heroe.y - sl.y)) sl.dirY = 0; else sl.dirX = 0; }
      else { const d = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]][Math.floor(Math.random() * 5)]; sl.dirX = d[0]; sl.dirY = d[1]; }
    }
    if (!choca(sl.x + sl.dirX * vSlime, sl.y, "slime")) sl.x += sl.dirX * vSlime;
    if (!choca(sl.x, sl.y + sl.dirY * vSlime, "slime")) sl.y += sl.dirY * vSlime;
    sl.x = Math.max(0, Math.min(COLS * TILE - TILE, sl.x));
    sl.y = Math.max(0, Math.min(ROWS * TILE - TILE, sl.y));
    if (Math.abs(sl.x - heroe.x) < 24 && Math.abs(sl.y - heroe.y) < 24) danarHeroe(ahora, sl.x, sl.y);
  }

  // Corazón escondido y corazones del suelo
  const ec = ENTIDADES.corazon;
  if (!corazonTomado && pantalla === ec.pantalla &&
      Math.abs(heroe.x - ec.x * TILE) < 22 && Math.abs(heroe.y - ec.y * TILE) < 22 && vida < H.vidaMaximaMediosCorazones) {
    corazonTomado = true; vida = Math.min(H.vidaMaximaMediosCorazones, vida + IT.corazon.curaMediosCorazones);
  }
  corazonesSuelo = corazonesSuelo.filter((c) => {
    if (Math.abs(heroe.x - c.x) < 22 && Math.abs(heroe.y - c.y) < 22 && vida < H.vidaMaximaMediosCorazones) {
      vida = Math.min(H.vidaMaximaMediosCorazones, vida + IT.corazon.curaMediosCorazones);
      return false;
    }
    return true;
  });

  // La Estrella
  const es = ENTIDADES.estrella;
  if (pantalla === es.pantalla && Math.abs(heroe.x - es.x * TILE) < 22 && Math.abs(heroe.y - es.y * TILE) < 22) {
    vida = H.vidaMaximaMediosCorazones;
    abrirDialogo(TEXTOS.estrella, () => { estado = "fin"; });
  }
}

// ---------- Dibujo ----------
function dibujarSprite(img, x, y) { ctx.drawImage(img, x, y); }
function dibujarCorazonHUD(x, y, medios) {
  ctx.save();
  ctx.fillStyle = "rgba(10,6,20,0.55)";
  ctx.fillRect(x, y, TILE, TILE);
  if (medios >= 2) { ctx.drawImage(IMG.corazon, x, y); }
  else if (medios === 1) {
    ctx.beginPath(); ctx.rect(x, y, TILE / 2, TILE); ctx.clip();
    ctx.drawImage(IMG.corazon, x, y);
  }
  ctx.restore();
}
function textoCentrado(texto, y, size, color, fuente) {
  ctx.font = (fuente || "bold ") + size + "px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(texto, canvas.width / 2, y);
}
function cajaDialogo(linea) {
  ctx.fillStyle = "rgba(12,8,26,0.92)";
  ctx.fillRect(12, ROWS * TILE - 84, COLS * TILE - 24, 72);
  ctx.strokeStyle = "#f0b41e"; ctx.lineWidth = 2;
  ctx.strokeRect(12, ROWS * TILE - 84, COLS * TILE - 24, 72);
  ctx.font = "15px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillStyle = "#f2eee4";
  // ajuste de línea simple por palabras
  const palabras = String(linea).split(" ");
  let l1 = "", l2 = "";
  for (const p of palabras) { if ((l1 + " " + p).trim().length <= 46) l1 = (l1 + " " + p).trim(); else l2 = (l2 + " " + p).trim(); }
  ctx.fillText(l1, 26, ROWS * TILE - 54);
  if (l2) ctx.fillText(l2, 26, ROWS * TILE - 32);
  textoCentrado("▼", ROWS * TILE - 18, 10, "#f0b41e", "");
  ctx.textAlign = "left";
}

function dibujar(ahora) {
  // Mundo
  for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) {
    dibujarSprite(IMG[TILE_SPRITE[tileEn(pantalla, cx, cy)]], cx * TILE, cy * TILE);
  }
  // Entidades
  const ec = ENTIDADES.corazon;
  if (!corazonTomado && pantalla === ec.pantalla) dibujarSprite(IMG.corazon, ec.x * TILE, ec.y * TILE);
  for (const c of corazonesSuelo) dibujarSprite(IMG.corazon, c.x, c.y);
  const es = ENTIDADES.estrella;
  if (pantalla === es.pantalla && estado !== "fin") dibujarSprite(IMG.estrella_dorada, es.x * TILE, es.y * TILE);
  const sb = ENTIDADES.sabio;
  if (pantalla === sb.pantalla) dibujarSprite(IMG.sabio, sb.x * TILE, sb.y * TILE);
  for (const sl of slimes) {
    const img = (Math.floor(ahora / 400) % 2 === 0) ? IMG.slime_1 : IMG.slime_2;
    if (ahora < sl.heridoHasta) { ctx.globalAlpha = 0.45; dibujarSprite(img, sl.x, sl.y); ctx.globalAlpha = 1; }
    else dibujarSprite(img, sl.x, sl.y);
  }
  // Héroe
  const parpadeo = ahora < heroe.invulnerableHasta && Math.floor(ahora / 90) % 2 === 0;
  if (!parpadeo) {
    let img;
    if (ahora < heroe.atacandoHasta) {
      img = heroe.dir === "izquierda" ? IMG_F.heroe_ataque : IMG.heroe_ataque;
      if (heroe.dir === "arriba") img = IMG.heroe_arriba;
      if (heroe.dir === "abajo") img = IMG.heroe_abajo;
    } else if (heroe.dir === "abajo") img = IMG.heroe_abajo;
    else if (heroe.dir === "arriba") img = IMG.heroe_arriba;
    else if (heroe.dir === "izquierda") img = IMG_F.heroe_lado;
    else img = IMG.heroe_lado;
    dibujarSprite(img, heroe.x, heroe.y);
    if (ahora < heroe.atacandoHasta && (heroe.dir === "arriba" || heroe.dir === "abajo")) {
      // espada dibujada en la dirección vertical
      ctx.save();
      const cxp = heroe.x + 16, cyp = heroe.y + (heroe.dir === "abajo" ? 30 : 2);
      ctx.translate(cxp, cyp);
      ctx.rotate(heroe.dir === "abajo" ? Math.PI * 0.75 : -Math.PI * 0.25);
      ctx.drawImage(IMG.espada, -16, -16);
      ctx.restore();
    }
  }
  // Letreros: placa pequeña dorada sobre el tile
  for (const l of ENTIDADES.letreros) {
    if (l.pantalla !== pantalla) continue;
    ctx.fillStyle = "#84643a";
    ctx.fillRect(l.x * TILE + 13, l.y * TILE + 14, 6, 12);
    ctx.fillStyle = "#dcbc7e";
    ctx.fillRect(l.x * TILE + 6, l.y * TILE + 4, 20, 12);
    ctx.strokeStyle = "#160f24"; ctx.lineWidth = 1;
    ctx.strokeRect(l.x * TILE + 6, l.y * TILE + 4, 20, 12);
  }
  // HUD de corazones
  for (let i = 0; i < H.vidaMaximaMediosCorazones / 2; i++) {
    dibujarCorazonHUD(8 + i * (TILE + 4), 8, Math.max(0, Math.min(2, vida - i * 2)));
  }

  if (estado === "titulo") {
    ctx.fillStyle = "rgba(10,6,22,0.88)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(IMG.estrella_dorada, canvas.width / 2 - 32, 26, 64, 64);
    textoCentrado(TEXTOS.titulo, 128, 27, "#ffe14d");
    textoCentrado(TEXTOS.subtitulo, 154, 15, "#c9f1ff", "");
    ctx.fillStyle = "#f2eee4"; ctx.font = "14px system-ui, sans-serif"; ctx.textAlign = "center";
    TEXTOS.apertura.forEach((l, i) => ctx.fillText(l, canvas.width / 2, 196 + i * 22));
    textoCentrado("Flechas / WASD · Z o Espacio: espada y hablar", 308, 12, "#aeb8c2", "");
    textoCentrado("— pulsa una tecla o toca la pantalla —", 330, 13, "#f0b41e", "");
  }
  if (estado === "dialogo" && dialogo) cajaDialogo(dialogo.lineas[0]);
  if (estado === "fin") {
    ctx.fillStyle = "rgba(10,6,22,0.9)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(IMG.estrella_dorada, canvas.width / 2 - 32, 40, 64, 64);
    ctx.fillStyle = "#ffe14d"; ctx.font = "bold 22px system-ui, sans-serif"; ctx.textAlign = "center";
    TEXTOS.fin.forEach((l, i) => ctx.fillText(l, canvas.width / 2, 150 + i * 30));
    textoCentrado("— pulsa una tecla para jugar otra vez —", 316, 12, "#aeb8c2", "");
  }
}

// ---------- Bucle ----------
let ultimo = performance.now();
function bucle(ahora) {
  const dt = Math.min(0.05, (ahora - ultimo) / 1000);
  ultimo = ahora;
  actualizar(dt, ahora);
  dibujar(ahora);
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);
