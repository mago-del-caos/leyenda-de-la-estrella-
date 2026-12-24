// juego.js v2 — Motor de «La Leyenda de la Estrella» (Aracknia 🕷️).
// Mundo de Snok 🐸 · sprites de Pulplus 🐙 · balance de Salamans 🦎 · textos de Ibis 🪶.
'use strict';

// Si la música fallara al cargar en algún navegador, el juego sigue sin sonido.
if (typeof Musica === 'undefined') {
  window.Musica = { iniciar() {}, tema() {}, sfx() {}, alternarSilencio() { return false; }, silencio: false };
}

const TILE = 32, ANCHO = 16, ALTO = 11;
const lienzo = document.getElementById('juego');
const ctx = lienzo.getContext('2d');
ctx.imageSmoothingEnabled = false;

// ---------- Sprites pre-renderizados (x2) ----------
const imgSprites = {};
function renderSprite(nombre, voltear) {
  const datos = SPRITES[nombre];
  if (!datos) return null;
  const c = document.createElement('canvas');
  c.width = 32; c.height = 32;
  const g = c.getContext('2d');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const ch = datos[y][voltear ? 15 - x : x];
    if (ch === '.') continue;
    g.fillStyle = PALETA[ch];
    g.fillRect(x * 2, y * 2, 2, 2);
  }
  return c;
}
for (const nombre of Object.keys(SPRITES)) imgSprites[nombre] = renderSprite(nombre, false);
imgSprites.heroe_lado_izq = renderSprite('heroe_lado', true);

const TILE_SPRITE = {
  '.': 'pasto', 'T': 'arbol', 'W': 'agua', 'P': 'camino', 'R': 'roca', 'C': 'pared_casa',
  'D': 'puerta', 'F': 'flores', '^': 'pico', 'B': 'puente', 'S': 'arena',
  'A': 'altar', 'U': 'tumba', 'E': 'escalera', 'G': 'puerta_templo'
};
const SOLIDOS = new Set(['T', 'W', 'R', 'C', '^', 'A', 'U', 'D', 'G']);
const SPRITE_ENEMIGO = {
  slime: ['slime_1', 'slime_2'], murcielago: ['murcielago_1', 'murcielago_2'],
  arana: ['arana_1', 'arana_2'], golem: ['golem_1', 'golem_2']
};
const TEMA_POR_ZONA = {
  aldea: 'aldea', mercado: 'aldea', jardin: 'aldea',
  bosque: 'aventura', lago: 'aventura', claro: 'aventura', muelle: 'aventura',
  cementerio: 'aventura', montana: 'aventura', ruinas: 'aventura', torre: 'aventura',
  cueva_entrada: 'cueva', cueva_camara: 'cueva',
  templo_ext: 'templo', templo_vestibulo: 'templo', templo_camara: 'templo'
};
const REJILLA = { montana: [0, 0], ruinas: [1, 0], templo_ext: [2, 0], torre: [3, 0],
  bosque: [0, 1], lago: [1, 1], jardin: [2, 1], cementerio: [3, 1],
  aldea: [0, 2], mercado: [1, 2], claro: [2, 2], muelle: [3, 2] };

// ---------- Estado ----------
let estado = 'titulo'; // titulo | intro | juego | dialogo | fin
let introPagina = 0;
let pantalla = MUNDO.heroeInicio.pantalla;
let heroe = { x: MUNDO.heroeInicio.x * TILE, y: MUNDO.heroeInicio.y * TILE, dir: 'abajo',
  vida: DATOS.heroe.vidaInicialMediosCorazones, vidaMax: DATOS.heroe.vidaMaximaInicialMediosCorazones,
  invulnHasta: 0, ataqueHasta: 0, enfriamientoHasta: 0 };
let herramientas = new Set();
let linterna = false, pocion = false, pocionesRecibidas = 0;
let corazonesRecogidos = new Set();
let visitadas = new Set([pantalla]);
let enemigos = [], drops = [], dialogo = null, altarVeces = 0, tpEnfriamientoHasta = 0;

function guardar() {
  try {
    localStorage.setItem('leyenda_v2', JSON.stringify({
      pantalla, x: heroe.x, y: heroe.y, vida: heroe.vida, vidaMax: heroe.vidaMax,
      herramientas: [...herramientas], linterna, pocion, pocionesRecibidas,
      corazonesRecogidos: [...corazonesRecogidos], visitadas: [...visitadas]
    }));
  } catch (e) { /* sin almacenamiento: la partida sigue en memoria */ }
}
function cargar() {
  try {
    const s = JSON.parse(localStorage.getItem('leyenda_v2') || 'null');
    if (!s) return false;
    pantalla = s.pantalla; heroe.x = s.x; heroe.y = s.y;
    heroe.vida = s.vida; heroe.vidaMax = s.vidaMax;
    herramientas = new Set(s.herramientas); linterna = s.linterna; pocion = s.pocion;
    pocionesRecibidas = s.pocionesRecibidas || 0;
    corazonesRecogidos = new Set(s.corazonesRecogidos); visitadas = new Set(s.visitadas);
    return true;
  } catch (e) { return false; }
}
const hayPartida = cargar();

// ---------- Entrada ----------
const teclas = new Set(), recien = new Set(), toque = {};
const MAPA_TECLAS = {
  ArrowUp: 'arriba', KeyW: 'arriba', ArrowDown: 'abajo', KeyS: 'abajo',
  ArrowLeft: 'izquierda', KeyA: 'izquierda', ArrowRight: 'derecha', KeyD: 'derecha',
  KeyZ: 'ataque', KeyJ: 'ataque', KeyX: 'hablar', KeyK: 'hablar', KeyE: 'hablar',
  Enter: 'hablar', Space: 'hablar', KeyP: 'pocion', KeyM: 'sonido'
};
addEventListener('keydown', e => {
  const accion = MAPA_TECLAS[e.code];
  if (!accion) return;
  e.preventDefault();
  Musica.iniciar();
  if (!e.repeat) recien.add(accion);
  teclas.add(accion);
});
addEventListener('keyup', e => { const a = MAPA_TECLAS[e.code]; if (a) teclas.delete(a); });
function enlazarBoton(id, accion) {
  const b = document.getElementById(id);
  const en = e => { e.preventDefault(); Musica.iniciar(); toque[accion] = true; recien.add(accion); };
  const fuera = e => { e.preventDefault(); toque[accion] = false; };
  b.addEventListener('pointerdown', en);
  b.addEventListener('pointerup', fuera);
  b.addEventListener('pointerleave', fuera);
  b.addEventListener('pointercancel', fuera);
}
enlazarBoton('btn-arriba', 'arriba'); enlazarBoton('btn-abajo', 'abajo');
enlazarBoton('btn-izquierda', 'izquierda'); enlazarBoton('btn-derecha', 'derecha');
enlazarBoton('btn-espada', 'ataque'); enlazarBoton('btn-hablar', 'hablar');
enlazarBoton('btn-pocion', 'pocion');
lienzo.addEventListener('pointerdown', () => { Musica.iniciar(); recien.add('hablar'); });
document.getElementById('btn-sonido').addEventListener('click', function () {
  Musica.iniciar();
  this.textContent = Musica.alternarSilencio() ? '🔇' : '🔊';
});
document.getElementById('borrar').addEventListener('click', () => {
  localStorage.removeItem('leyenda_v2');
  location.reload();
});
if (Musica.silencio) document.getElementById('btn-sonido').textContent = '🔇';
const pulsado = a => teclas.has(a) || !!toque[a];
const recienPulsado = a => recien.has(a);

// ---------- Mundo ----------
function tileEn(pan, tx, ty) {
  if (tx < 0 || tx >= ANCHO || ty < 0 || ty >= ALTO) return 'T';
  return MUNDO.pantallas[pan][ty][tx];
}
function esSolido(pan, tx, ty) {
  // Fuera de la rejilla: sólido SALVO en el borde donde hay salida (si no, el héroe jamás cruza).
  if (tx < 0 || tx >= ANCHO || ty < 0 || ty >= ALTO) {
    const s = MUNDO.salidas[pan] || {};
    if (tx < 0) return !s.O;
    if (tx >= ANCHO) return !s.E;
    if (ty < 0) return !s.N;
    return !s.S;
  }
  return SOLIDOS.has(tileEn(pan, tx, ty));
}
function cajaChoca(x, y) {
  // Caja de pies del héroe/enemigo: 20x12 px en la base.
  const x0 = Math.floor((x + 6) / TILE), x1 = Math.floor((x + 25) / TILE);
  const y0 = Math.floor((y + 19) / TILE), y1 = Math.floor((y + 30) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++)
    if (esSolido(pantalla, tx, ty)) return true;
  // NPCs como obstáculo
  for (const n of MUNDO.npcs) if (n.pantalla === pantalla) {
    const nx = n.x * TILE, ny = n.y * TILE;
    if (x + 26 > nx + 4 && x + 6 < nx + 28 && y + 31 > ny + 16 && y + 19 < ny + 32) return true;
  }
  return false;
}
function cargarEnemigos() {
  enemigos = MUNDO.enemigos.filter(e => e.pantalla === pantalla).map(e => {
    const d = DATOS.enemigos[e.tipo];
    return { tipo: e.tipo, x: e.x * TILE, y: e.y * TILE, vida: d.vidaGolpesDeEspada,
      dirX: 0, dirY: 1, cambiaDir: 0, enfriamientoHasta: 0, fase: Math.random() * 6 };
  });
  drops = [];
}
function cambiarPantalla(nueva, x, y) {
  pantalla = nueva; heroe.x = x; heroe.y = y;
  visitadas.add(nueva);
  cargarEnemigos();
  Musica.tema(TEMA_POR_ZONA[nueva] || 'aventura');
  guardar(); pintarHUD(); pintarMinimapa();
}
function tileFrente() {
  const cx = Math.floor((heroe.x + 16) / TILE), cy = Math.floor((heroe.y + 22) / TILE);
  const d = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] }[heroe.dir];
  return { tx: cx + d[0], ty: cy + d[1] };
}

// ---------- Diálogos ----------
function abrirDialogo(lineas, alCerrar) {
  if (!lineas || !lineas.length) { if (alCerrar) alCerrar(); return; }
  dialogo = { lineas, i: 0, alCerrar };
  estado = 'dialogo';
  Musica.sfx('dialogo');
}
function avanzarDialogo() {
  if (!dialogo) return;
  dialogo.i++;
  Musica.sfx('dialogo');
  if (dialogo.i >= dialogo.lineas.length) {
    const cb = dialogo.alCerrar;
    dialogo = null; estado = 'juego';
    if (cb) cb();
    guardar();
  }
}
function interactuar() {
  const { tx, ty } = tileFrente();
  // NPC en el tile de enfrente
  const npc = MUNDO.npcs.find(n => n.pantalla === pantalla && n.x === tx && n.y === ty);
  if (npc) {
    if (npc.id === 'cantero') {
      abrirDialogo(herramientas.size === 0 ? TEXTOS.cantero.sin_herramientas : TEXTOS.cantero.recordatorio);
    } else if (npc.id === 'mercader') {
      abrirDialogo(TEXTOS.mercader);
    } else if (npc.id === 'nina') {
      if (herramientas.size === 0) abrirDialogo(TEXTOS.nina.sin_herramienta);
      else {
        const regala = !pocion && pocionesRecibidas < herramientas.size;
        abrirDialogo(TEXTOS.nina.con_herramienta, regala ? () => {
          pocion = true; pocionesRecibidas++; Musica.sfx('item'); pintarHUD();
        } : null);
      }
    } else if (npc.id === 'guardia') {
      abrirDialogo(herramientas.size >= 3 ? TEXTOS.guardia.con_herramientas : TEXTOS.guardia.sin_herramientas);
    }
    return;
  }
  // Letrero en el tile de enfrente
  const letrero = MUNDO.letreros.find(l => l.pantalla === pantalla && l.x === tx && l.y === ty);
  if (letrero) { abrirDialogo([TEXTOS.letreros[letrero.texto]]); return; }
  // Puerta del Templo
  const p = MUNDO.puertaTemplo;
  if (pantalla === p.pantalla && tx === p.x && ty === p.y) {
    if (herramientas.size >= 3) {
      Musica.sfx('puerta');
      cambiarPantalla(p.destino, p.dx * TILE, p.dy * TILE);
    } else {
      abrirDialogo(TEXTOS.guardia.sin_herramientas);
    }
    return;
  }
  // Altar de la cámara: las dos inscripciones, alternadas
  if (pantalla === 'templo_camara' && tileEn(pantalla, tx, ty) === 'A') {
    altarVeces++;
    abrirDialogo([altarVeces % 2 === 1 ? TEXTOS.inscripciones.piedra_perfecta : TEXTOS.inscripciones.tres_luces]);
  }
}

// ---------- Recogibles ----------
function revisarRecogibles() {
  const cx = Math.floor((heroe.x + 16) / TILE), cy = Math.floor((heroe.y + 22) / TILE);
  for (const h of MUNDO.herramientas) {
    if (h.pantalla === pantalla && h.x === cx && h.y === cy && !herramientas.has(h.id)) {
      herramientas.add(h.id);
      Musica.sfx('item');
      abrirDialogo([...TEXTOS['herramienta_' + h.id],
        '⚔ Tu espada se templa con la herramienta: ahora golpea con fuerza ' + (DATOS.heroe.danoEspadaGolpes + herramientas.size) + '. Sin ella, el camino sería imposible.']);
      pintarHUD();
      return;
    }
  }
  const l = MUNDO.linterna;
  if (!linterna && l.pantalla === pantalla && l.x === cx && l.y === cy) {
    linterna = true; Musica.sfx('item'); abrirDialogo(TEXTOS.linterna); pintarHUD(); return;
  }
  for (const c of MUNDO.corazonesEscondidos) {
    if (c.pantalla === pantalla && c.x === cx && c.y === cy && !corazonesRecogidos.has(c.id)) {
      corazonesRecogidos.add(c.id);
      heroe.vidaMax += DATOS.items.corazonEscondido.aumentaVidaMaximaMediosCorazones;
      heroe.vida = Math.min(heroe.vidaMax, heroe.vida + DATOS.items.corazonEscondido.curaAlRecogerMediosCorazones);
      Musica.sfx('item'); pintarHUD();
      return;
    }
  }
  const e = MUNDO.estrella;
  if (e.pantalla === pantalla && e.x === cx && e.y === cy) {
    heroe.vida = heroe.vidaMax;
    Musica.sfx('estrella');
    abrirDialogo(TEXTOS.estrella, () => { estado = 'fin'; });
    pintarHUD();
    return;
  }
  // Teletransportes (E)
  const ahora = performance.now();
  if (ahora > tpEnfriamientoHasta) {
    const tp = MUNDO.teletransportes.find(t => t.pantalla === pantalla && t.x === cx && t.y === cy);
    if (tp) {
      tpEnfriamientoHasta = ahora + 600;
      Musica.sfx('puerta');
      cambiarPantalla(tp.destino, tp.dx * TILE, tp.dy * TILE);
    }
  }
  // Drops
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    if (Math.abs(d.x - heroe.x) < 24 && Math.abs(d.y - heroe.y) < 24) {
      if (d.tipo === 'corazon') {
        if (heroe.vida >= heroe.vidaMax) continue;
        heroe.vida = Math.min(heroe.vidaMax, heroe.vida + DATOS.items.corazon.curaMediosCorazones);
        Musica.sfx('corazon');
      } else {
        if (pocion) continue;
        pocion = true; Musica.sfx('pocion');
      }
      drops.splice(i, 1); pintarHUD();
    }
  }
}

// ---------- Combate y enemigos ----------
function atacar(ahora) {
  if (ahora < heroe.enfriamientoHasta) return;
  heroe.enfriamientoHasta = ahora + DATOS.heroe.enfriamientoEspadaMs;
  heroe.ataqueHasta = ahora + 150;
  Musica.sfx('espada');
  const { tx, ty } = tileFrente();
  for (let i = enemigos.length - 1; i >= 0; i--) {
    const en = enemigos[i];
    const etx = Math.floor((en.x + 16) / TILE), ety = Math.floor((en.y + 16) / TILE);
    if (Math.abs(etx - tx) + Math.abs(ety - ty) <= 1 && Math.abs(en.x - heroe.x) < 44 && Math.abs(en.y - heroe.y) < 44) {
      en.vida -= DATOS.heroe.danoEspadaGolpes + herramientas.size;
      Musica.sfx('golpe');
      const d = DATOS.enemigos[en.tipo];
      if (!d.inmuneAlRetroceso) {
        const kx = en.x + Math.sign(en.x - heroe.x) * TILE * 0.6;
        const ky = en.y + Math.sign(en.y - heroe.y) * TILE * 0.6;
        if (!cajaChocaEnemigo(kx, en.y)) en.x = kx;
        if (!cajaChocaEnemigo(en.x, ky)) en.y = ky;
      }
      if (en.vida <= 0) {
        if (en.tipo === 'golem') {
          drops.push({ tipo: pocion ? 'corazon' : 'pocion', x: en.x, y: en.y, ttl: 12000 });
        } else if (Math.random() < d.probabilidadCorazon) {
          drops.push({ tipo: 'corazon', x: en.x, y: en.y, ttl: 9000 });
        }
        enemigos.splice(i, 1);
      }
    }
  }
}
function cajaChocaEnemigo(x, y) {
  const x0 = Math.floor((x + 6) / TILE), x1 = Math.floor((x + 25) / TILE);
  const y0 = Math.floor((y + 19) / TILE), y1 = Math.floor((y + 30) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++)
    if (esSolido(pantalla, tx, ty)) return true;
  return false;
}
function actualizarEnemigos(dt, ahora) {
  for (const en of enemigos) {
    const d = DATOS.enemigos[en.tipo];
    const vel = d.velocidadCasillasPorSegundo * TILE * dt;
    if (en.tipo === 'murcielago') {
      if (ahora > en.cambiaDir) {
        en.cambiaDir = ahora + d.cambioDeDireccionMs;
        const a = Math.random() * Math.PI * 2;
        en.dirX = Math.cos(a); en.dirY = Math.sin(a);
      }
      moverEnemigo(en, en.dirX * vel, en.dirY * vel);
    } else {
      // Persigue si está cerca; si no, deambula lento.
      const dx = heroe.x - en.x, dy = heroe.y - en.y;
      const dist = Math.hypot(dx, dy);
      let mx = 0, my = 0;
      if (dist < TILE * 5 && dist > 4) { mx = (dx / dist) * vel; my = (dy / dist) * vel; }
      else if (Math.random() < 0.008) { en.dirX = Math.random() - 0.5; en.dirY = Math.random() - 0.5; }
      else { mx = en.dirX * vel * 0.4; my = en.dirY * vel * 0.4; }
      moverEnemigo(en, mx, my);
    }
    // Daño por contacto
    if (Math.abs(en.x - heroe.x) < 26 && Math.abs(en.y - heroe.y) < 26 &&
        ahora > heroe.invulnHasta && ahora > en.enfriamientoHasta) {
      en.enfriamientoHasta = ahora + d.enfriamientoDanoMs;
      heroe.invulnHasta = ahora + DATOS.heroe.invulnerabilidadTrasDanoMs;
      heroe.vida -= d.danoAlHeroeMediosCorazones;
      Musica.sfx('dano');
      const kx = heroe.x - Math.sign(en.x - heroe.x) * TILE * DATOS.heroe.retrocesoAlRecibirDanoCasillas;
      const ky = heroe.y - Math.sign(en.y - heroe.y) * TILE * DATOS.heroe.retrocesoAlRecibirDanoCasillas;
      if (!cajaChoca(kx, heroe.y)) heroe.x = kx;
      if (!cajaChoca(heroe.x, ky)) heroe.y = ky;
      pintarHUD();
      if (heroe.vida <= 0) morir();
    }
  }
  for (let i = drops.length - 1; i >= 0; i--) {
    drops[i].ttl -= dt * 1000;
    if (drops[i].ttl <= 0) drops.splice(i, 1);
  }
}
function moverEnemigo(en, mx, my) {
  if (!cajaChocaEnemigo(en.x + mx, en.y)) en.x += mx; else en.dirX *= -1;
  if (!cajaChocaEnemigo(en.x, en.y + my)) en.y += my; else en.dirY *= -1;
  en.x = Math.max(0, Math.min(ANCHO * TILE - 32, en.x));
  en.y = Math.max(0, Math.min(ALTO * TILE - 32, en.y));
}
function morir() {
  Musica.sfx('muerte');
  const r = DATOS.reglas.alPerderTodaLaVida;
  heroe.vida = Math.ceil(heroe.vidaMax * r.vidaAlReaparecerFraccionDelMaximoActual);
  cambiarPantalla('aldea', MUNDO.heroeInicio.x * TILE, MUNDO.heroeInicio.y * TILE);
  heroe.invulnHasta = performance.now() + 1500;
  pintarHUD();
}
function usarPocion() {
  if (!pocion || heroe.vida >= heroe.vidaMax) return;
  pocion = false;
  heroe.vida = Math.min(heroe.vidaMax, heroe.vida + DATOS.heroe.pocion.curaMediosCorazones);
  Musica.sfx('pocion');
  pintarHUD(); guardar();
}

// ---------- Héroe ----------
function actualizarHeroe(dt, ahora) {
  let dx = 0, dy = 0;
  if (pulsado('arriba')) { dy = -1; heroe.dir = 'arriba'; }
  else if (pulsado('abajo')) { dy = 1; heroe.dir = 'abajo'; }
  else if (pulsado('izquierda')) { dx = -1; heroe.dir = 'izquierda'; }
  else if (pulsado('derecha')) { dx = 1; heroe.dir = 'derecha'; }
  const vel = DATOS.heroe.velocidadCasillasPorSegundo * TILE * dt;
  if (dx && !cajaChoca(heroe.x + dx * vel, heroe.y)) heroe.x += dx * vel;
  if (dy && !cajaChoca(heroe.x, heroe.y + dy * vel)) heroe.y += dy * vel;
  // Transiciones de borde
  const salidas = MUNDO.salidas[pantalla];
  if (heroe.x < -14 && salidas.O) cambiarPantalla(salidas.O, ANCHO * TILE - 34, heroe.y);
  else if (heroe.x > ANCHO * TILE - 18 && salidas.E) cambiarPantalla(salidas.E, 2, heroe.y);
  else if (heroe.y < -14 && salidas.N) cambiarPantalla(salidas.N, heroe.x, ALTO * TILE - 34);
  else if (heroe.y > ALTO * TILE - 18 && salidas.S) cambiarPantalla(salidas.S, heroe.x, 2);
  // Red de seguridad muy holgada: NUNCA debe interferir con los umbrales de transición (-14 / 494 / 334).
  heroe.x = Math.max(-40, Math.min(ANCHO * TILE + 8, heroe.x));
  heroe.y = Math.max(-40, Math.min(ALTO * TILE + 8, heroe.y));
  if (recienPulsado('ataque')) atacar(ahora);
  if (recienPulsado('hablar')) interactuar();
  if (recienPulsado('pocion')) usarPocion();
  revisarRecogibles();
}

// ---------- Dibujo ----------
function dibujarLetrero(x, y) {
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x + 14, y + 14, 4, 14);
  ctx.fillStyle = '#a97c46'; ctx.fillRect(x + 6, y + 4, 20, 12);
  ctx.fillStyle = '#7c5a30'; ctx.fillRect(x + 6, y + 4, 20, 2);
  ctx.fillStyle = '#3a2812'; ctx.fillRect(x + 9, y + 8, 14, 2); ctx.fillRect(x + 9, y + 12, 10, 2);
}
function dibujarMundo(ahora) {
  const filas = MUNDO.pantallas[pantalla];
  for (let ty = 0; ty < ALTO; ty++) for (let tx = 0; tx < ANCHO; tx++) {
    const spr = TILE_SPRITE[filas[ty][tx]];
    if (spr && imgSprites[spr]) ctx.drawImage(imgSprites[spr], tx * TILE, ty * TILE);
  }
  // Ítems del mapa
  for (const h of MUNDO.herramientas)
    if (h.pantalla === pantalla && !herramientas.has(h.id))
      ctx.drawImage(imgSprites[h.sprite], h.x * TILE, h.y * TILE + Math.sin(ahora / 300 + h.x) * 2);
  const l = MUNDO.linterna;
  if (!linterna && l.pantalla === pantalla) ctx.drawImage(imgSprites.linterna, l.x * TILE, l.y * TILE);
  for (const c of MUNDO.corazonesEscondidos)
    if (c.pantalla === pantalla && !corazonesRecogidos.has(c.id))
      ctx.drawImage(imgSprites.corazon, c.x * TILE, c.y * TILE + Math.sin(ahora / 280) * 2);
  const e = MUNDO.estrella;
  if (e.pantalla === pantalla) ctx.drawImage(imgSprites.estrella_dorada, e.x * TILE, e.y * TILE + Math.sin(ahora / 350) * 2);
  for (const s of MUNDO.letreros) if (s.pantalla === pantalla) dibujarLetrero(s.x * TILE, s.y * TILE);
  for (const n of MUNDO.npcs) if (n.pantalla === pantalla) ctx.drawImage(imgSprites[n.sprite], n.x * TILE, n.y * TILE);
  for (const d of drops)
    ctx.drawImage(imgSprites[d.tipo === 'corazon' ? 'corazon' : 'pocion'], d.x, d.y + Math.sin(ahora / 200) * 2);
  for (const en of enemigos) {
    const frames = SPRITE_ENEMIGO[en.tipo];
    const f = frames[Math.floor(ahora / 260 + en.fase) % frames.length];
    ctx.drawImage(imgSprites[f], en.x, en.y);
  }
  // Héroe
  const parpadeo = ahora < heroe.invulnHasta && Math.floor(ahora / 90) % 2 === 0;
  if (!parpadeo) {
    const moviendo = pulsado('arriba') || pulsado('abajo') || pulsado('izquierda') || pulsado('derecha');
    const paso = moviendo && Math.floor(ahora / 170) % 2 === 1 ? '_2' : '_1';
    let spr = 'aprendiz_abajo_1';
    if (ahora < heroe.ataqueHasta) spr = 'aprendiz_ataque_paleta';
    else if (heroe.dir === 'arriba') spr = 'aprendiz_arriba' + paso;
    else if (heroe.dir === 'abajo') spr = 'aprendiz_abajo' + paso;
    else if (heroe.dir === 'izquierda') spr = 'aprendiz_izquierda' + paso;
    else if (heroe.dir === 'derecha') spr = 'aprendiz_derecha' + paso;
    ctx.drawImage(imgSprites[spr], heroe.x, heroe.y);
  }
  // Oscuridad de la Cueva
  if (pantalla.startsWith('cueva')) {
    const radio = (linterna ? DATOS.items.linterna.radioLuzConLinternaCasillas
      : DATOS.items.linterna.radioLuzSinLinternaCasillas) * TILE;
    const cxp = heroe.x + 16, cyp = heroe.y + 16;
    const grad = ctx.createRadialGradient(cxp, cyp, radio * 0.55, cxp, cyp, radio + 46);
    grad.addColorStop(0, 'rgba(3,0,12,0)');
    grad.addColorStop(1, 'rgba(3,0,12,0.97)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ANCHO * TILE, ALTO * TILE);
  }
}
function dibujarDialogo() {
  if (!dialogo) return;
  const texto = dialogo.lineas[dialogo.i];
  ctx.fillStyle = 'rgba(10,6,24,0.92)';
  ctx.fillRect(10, ALTO * TILE - 86, ANCHO * TILE - 20, 76);
  ctx.strokeStyle = '#f0b41e'; ctx.lineWidth = 2;
  ctx.strokeRect(10, ALTO * TILE - 86, ANCHO * TILE - 20, 76);
  ctx.fillStyle = '#f2eee4';
  ctx.font = '15px system-ui, sans-serif';
  const palabras = texto.split(' ');
  let linea = '', yy = ALTO * TILE - 60;
  for (const p of palabras) {
    if (ctx.measureText(linea + ' ' + p).width > ANCHO * TILE - 52 && linea) {
      ctx.fillText(linea, 24, yy); yy += 19; linea = p;
    } else linea = linea ? linea + ' ' + p : p;
  }
  ctx.fillText(linea, 24, yy);
  ctx.fillStyle = '#ffe14d';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(dialogo.i < dialogo.lineas.length - 1 ? '▼ sigue' : '▼ cierra', ANCHO * TILE - 86, ALTO * TILE - 18);
  ctx.fillStyle = '#8a93a3';
  ctx.fillText('✕', ANCHO * TILE - 30, ALTO * TILE - 66);
}
function dibujarTitulo(ahora) {
  ctx.fillStyle = '#0d0518';
  ctx.fillRect(0, 0, ANCHO * TILE, ALTO * TILE);
  const filas = MUNDO.pantallas.aldea;
  ctx.globalAlpha = 0.35;
  for (let ty = 0; ty < ALTO; ty++) for (let tx = 0; tx < ANCHO; tx++) {
    const spr = TILE_SPRITE[filas[ty][tx]];
    if (spr && imgSprites[spr]) ctx.drawImage(imgSprites[spr], tx * TILE, ty * TILE);
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(imgSprites.estrella_dorada, ANCHO * TILE / 2 - 16, 26 + Math.sin(ahora / 400) * 3);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(TEXTOS.titulo, ANCHO * TILE / 2, 104);
  ctx.fillStyle = '#c9f1ff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(TEXTOS.subtitulo, ANCHO * TILE / 2, 130);
  ctx.drawImage(imgSprites.aprendiz_abajo_1, ANCHO * TILE / 2 - 32, 148, 64, 64);
  ctx.fillStyle = '#f2eee4';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('El aprendiz constructor y la luz que se apagó', ANCHO * TILE / 2, 244);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(hayPartida ? '— Continúa tu partida: pulsa Enter o toca la pantalla —'
    : '— Pulsa Enter o toca la pantalla para empezar —', ANCHO * TILE / 2, 316);
  ctx.textAlign = 'left';
}
function dibujarIntro(ahora) {
  ctx.fillStyle = '#0d0518';
  ctx.fillRect(0, 0, ANCHO * TILE, ALTO * TILE);
  ctx.drawImage(imgSprites.estrella_dorada, ANCHO * TILE / 2 - 16, 30 + Math.sin(ahora / 400) * 3);
  const pagina = TEXTOS.historia_intro[introPagina];
  ctx.fillStyle = '#f2eee4';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  pagina.forEach((l, i) => ctx.fillText(l, ANCHO * TILE / 2, 130 + i * 28));
  ctx.fillStyle = '#ffe14d';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText((introPagina + 1) + ' / ' + TEXTOS.historia_intro.length + '   ▼ toca o pulsa Enter', ANCHO * TILE / 2, ALTO * TILE - 22);
  ctx.textAlign = 'left';
}
function dibujarFin() {
  ctx.fillStyle = '#0d0518';
  ctx.fillRect(0, 0, ANCHO * TILE, ALTO * TILE);
  ctx.drawImage(imgSprites.estrella_dorada, ANCHO * TILE / 2 - 16, 40);
  ctx.fillStyle = '#f2eee4';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  TEXTOS.fin.forEach((l, i) => ctx.fillText(l, ANCHO * TILE / 2, 120 + i * 24));
  ctx.textAlign = 'left';
}

// ---------- HUD ----------
function pintarHUD() {
  const cont = document.getElementById('corazones');
  let html = '';
  const total = heroe.vidaMax / 2;
  for (let i = 0; i < total; i++) {
    const v = heroe.vida - i * 2;
    html += '<span class="cor' + (v >= 2 ? '' : v === 1 ? ' mitad' : ' vacio') + '">♥</span>';
  }
  cont.innerHTML = html;
  const iconos = document.getElementById('iconos');
  iconos.innerHTML = '';
  const lista = [
    ['escuadra', herramientas.has('escuadra')], ['compas_item', herramientas.has('compas')],
    ['plomada', herramientas.has('plomada')], ['linterna', linterna], ['pocion', pocion]
  ];
  for (const [spr, tiene] of lista) {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    if (!tiene) c.className = 'no-tiene';
    c.getContext('2d').drawImage(imgSprites[spr], 0, 0);
    iconos.appendChild(c);
  }
  document.getElementById('btn-pocion').disabled = !pocion;
}
function pintarMinimapa() {
  const mm = document.getElementById('minimapa').getContext('2d');
  mm.fillStyle = '#160b28'; mm.fillRect(0, 0, 68, 56);
  for (const [nombre, [c, f]] of Object.entries(REJILLA)) {
    const x = 2 + c * 14, y = 2 + f * 14;
    mm.fillStyle = visitadas.has(nombre) ? '#5f3d8f' : '#241538';
    mm.fillRect(x, y, 12, 12);
    if (nombre === pantalla) { mm.strokeStyle = '#ffe14d'; mm.lineWidth = 2; mm.strokeRect(x, y, 12, 12); }
  }
  const dentroCueva = pantalla.startsWith('cueva'), dentroTemplo = pantalla.startsWith('templo_') && pantalla !== 'templo_ext';
  mm.fillStyle = dentroCueva ? '#ffe14d' : (visitadas.has('cueva_entrada') ? '#5f3d8f' : '#241538');
  mm.fillRect(2, 46, 12, 8);
  mm.fillStyle = dentroTemplo ? '#ffe14d' : (visitadas.has('templo_vestibulo') ? '#5f3d8f' : '#241538');
  mm.fillRect(18, 46, 12, 8);
}

// ---------- Bucle principal ----------
cargarEnemigos();
pintarHUD(); pintarMinimapa();
let ultimoT = performance.now();
function bucle(ahora) {
  const dt = Math.min(0.05, (ahora - ultimoT) / 1000);
  ultimoT = ahora;
  if (recienPulsado('sonido')) {
    const b = document.getElementById('btn-sonido');
    b.textContent = Musica.alternarSilencio() ? '🔇' : '🔊';
  }
  if (estado === 'titulo') {
    Musica.tema('titulo');
    if (recienPulsado('hablar') || recienPulsado('ataque')) {
      if (hayPartida) {
        estado = 'juego';
        Musica.tema(TEMA_POR_ZONA[pantalla] || 'aventura');
      } else { estado = 'intro'; introPagina = 0; }
    }
    dibujarTitulo(ahora);
  } else if (estado === 'intro') {
    dibujarIntro(ahora);
    if (recienPulsado('hablar') || recienPulsado('ataque')) {
      introPagina++;
      if (introPagina >= TEXTOS.historia_intro.length) {
        estado = 'juego';
        Musica.tema(TEMA_POR_ZONA[pantalla] || 'aventura');
      }
    }
  } else if (estado === 'dialogo') {
    dibujarMundo(ahora);
    dibujarDialogo();
    if (recienPulsado('hablar') || recienPulsado('ataque')) avanzarDialogo();
  } else if (estado === 'fin') {
    dibujarFin();
  } else {
    actualizarHeroe(dt, ahora);
    actualizarEnemigos(dt, ahora);
    dibujarMundo(ahora);
  }
  recien.clear();
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

// Gancho de estado para la verificación automática (solo lectura de conveniencia).
window.JUEGO = { get estado() { return estado; }, get pantalla() { return pantalla; },
  get heroe() { return heroe; }, get herramientas() { return herramientas; },
  get linterna() { return linterna; }, get enemigos() { return enemigos; },
  ir(pan, x, y) { cambiarPantalla(pan, x * TILE, y * TILE); } };
