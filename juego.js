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
const SOLIDOS = new Set(['T', 'W', 'R', 'C', '^', 'A', 'U', 'G']);
const SPRITE_ENEMIGO = {
  slime: ['slime_1', 'slime_2'], murcielago: ['murcielago_1', 'murcielago_2'],
  arana: ['arana_1', 'arana_2'], golem: ['golem_1', 'golem_2']
};
const TEMA_POR_ZONA = {
  aldea: 'aldea', mercado: 'aldea', mercado_alto: 'aldea', jardin: 'aldea',
  casa_cantero: 'aldea', tienda: 'aldea', huerta: 'aldea', pueblo_rio: 'aldea',
  templo_ext: 'templo', templo_vestibulo: 'templo', templo_sala: 'templo',
  templo_antesala: 'templo', templo_camara: 'templo',
  cueva_entrada: 'cueva', cueva_galeria: 'cueva', cueva_lago: 'cueva', cueva_camara: 'cueva',
  cascada_oculta: 'cueva', cascada_gruta: 'cueva', cascada_santuario: 'cueva',
  cripta_entrada: 'cueva', cripta_galeria: 'cueva', cripta_arena: 'cueva',
  cantera_galeria: 'cueva', cantera_pozo: 'cueva', cantera_arena: 'cueva'
};
const REJILLA = { cumbre: [0, 0], montana: [1, 0], ruinas: [2, 0], templo_ext: [3, 0], torre: [4, 0], cantera_alta: [5, 0], cantera: [6, 0], mirador_esfinge: [7, 0],
  bosque_profundo: [0, 1], bosque: [1, 1], lago_alto: [2, 1], rio_alto: [3, 1], cascada: [4, 1], rio_bajo: [5, 1], cementerio_viejo: [6, 1], cementerio: [7, 1],
  senda_roble: [0, 2], claro_roble: [1, 2], lago: [2, 2], puente_rio: [3, 2], jardin: [4, 2], mercado_alto: [5, 2], campos: [6, 2], muelle_alto: [7, 2],
  aldea: [0, 3], mercado: [1, 3], claro: [2, 3], vado: [3, 3], huerta: [4, 3], pueblo_rio: [5, 3], playa: [6, 3], muelle: [7, 3],
  campos_sur: [0, 4], molino: [1, 4], pradera: [2, 4], ribera: [3, 4], delta: [4, 4], marisma: [5, 4], costa: [6, 4], faro: [7, 4] };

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
let reliquias = new Set(), jefesDerrotados = new Set(), banderas = {};
let proyectiles = [], bombasPuestas = [], jefePendiente = null, eleccion = null;
let ganchoEnfriamientoHasta = 0, bombaEnfriamientoHasta = 0, ganchoFx = null;

function guardar() {
  try {
    localStorage.setItem('leyenda_v3', JSON.stringify({
      pantalla, x: heroe.x, y: heroe.y, vida: heroe.vida, vidaMax: heroe.vidaMax,
      herramientas: [...herramientas], linterna, pocion, pocionesRecibidas,
      corazonesRecogidos: [...corazonesRecogidos], visitadas: [...visitadas],
      reliquias: [...reliquias], jefesDerrotados: [...jefesDerrotados], banderas
    }));
  } catch (e) { /* sin almacenamiento: la partida sigue en memoria */ }
}
function cargar() {
  try {
    const s = JSON.parse(localStorage.getItem('leyenda_v3') || 'null');
    if (!s) return false;
    pantalla = s.pantalla; heroe.x = s.x; heroe.y = s.y;
    heroe.vida = s.vida; heroe.vidaMax = s.vidaMax;
    herramientas = new Set(s.herramientas); linterna = s.linterna; pocion = s.pocion;
    pocionesRecibidas = s.pocionesRecibidas || 0;
    corazonesRecogidos = new Set(s.corazonesRecogidos); visitadas = new Set(s.visitadas);
    reliquias = new Set(s.reliquias || []); jefesDerrotados = new Set(s.jefesDerrotados || []);
    banderas = s.banderas || {};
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
  KeyC: 'gancho', KeyB: 'bomba',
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
enlazarBoton('btn-gancho', 'gancho'); enlazarBoton('btn-bomba', 'bomba');
lienzo.addEventListener('pointerdown', () => { Musica.iniciar(); recien.add('hablar'); });
document.getElementById('btn-sonido').addEventListener('click', function () {
  Musica.iniciar();
  this.textContent = Musica.alternarSilencio() ? '🔇' : '🔊';
});
document.getElementById('borrar').addEventListener('click', () => {
  localStorage.removeItem('leyenda_v3');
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
  drops = []; proyectiles = []; bombasPuestas = [];
  jefePendiente = null;
  const jf = (MUNDO.jefes || []).find(j => j.pantalla === pantalla && !jefesDerrotados.has(j.id));
  if (jf) {
    const d = DATOS.jefes[jf.id];
    enemigos.push({ tipo: 'jefe', jefeId: jf.id, sprite: jf.sprite, x: jf.x * TILE, y: jf.y * TILE,
      vida: d.vida, dirX: 0, dirY: 1, cambiaDir: 0, enfriamientoHasta: 0, fase: 0,
      esJefe: true, activo: false, estadoPatron: 'perseguir',
      estadoHasta: performance.now() + (jf.id === 'esfinge' ? 1500 : 4000),
      dispHasta: 0, invocoMitad: false, oleadas: 0, aturdidoHasta: 0 });
    jefePendiente = jf.id;
  }
}
function cambiarPantalla(nueva, x, y) {
  pantalla = nueva; heroe.x = x; heroe.y = y;
  visitadas.add(nueva);
  cargarEnemigos();
  Musica.tema(TEMA_POR_ZONA[nueva] || 'aventura');
  guardar(); pintarHUD(); pintarMinimapa();
  if (jefePendiente) {
    const id = jefePendiente;
    abrirDialogo(TEXTOS.jefes[id].presentacion, () => {
      const b = enemigos.find(e => e.esJefe);
      if (b) b.activo = true;
    });
  } else if (nueva === 'ruinas_vestibulo' && !banderas.arquitecto) {
    banderas.arquitecto = 1; abrirDialogo(TEXTOS.arquitecto);
  } else if (nueva === 'cementerio' && !banderas.cementerio) {
    banderas.cementerio = 1; abrirDialogo(TEXTOS.cementerio);
  } else if (nueva === 'puente_rio' && !banderas.rio) {
    banderas.rio = 1; abrirDialogo(TEXTOS.rio);
  }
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
      if (herramientas.size >= 3) {
        abrirDialogo(TEXTOS.cantero.con_las_tres, !reliquias.has('nivel') ? () => {
          reliquias.add('nivel'); Musica.sfx('item'); pintarHUD(); guardar();
          abrirDialogo(['El Viejo Cantero te entrega el Nivel Sagrado.',
            'Su enseñanza: quien se mide a sí mismo ya no lo empuja cualquier golpe.']);
        } : null);
      } else {
        abrirDialogo(herramientas.size === 0 ? TEXTOS.cantero.sin_herramientas : TEXTOS.cantero.recordatorio);
      }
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
    } else if (npc.id === 'pescadora') {
      abrirDialogo(TEXTOS.pescadora);
    } else if (npc.id === 'farero') {
      abrirDialogo(TEXTOS.farero);
    } else if (npc.id === 'molinera') {
      abrirDialogo(TEXTOS.molinera);
    } else if (npc.id === 'esfinge') {
      abrirDialogo(TEXTOS.esfinge.pregunta, () => {
        abrirEleccion(['La que cargo en la espalda', 'La que llevo dentro sin pulir'],
          i => abrirDialogo(i === 1 ? TEXTOS.esfinge.acierto : TEXTOS.esfinge.fallo));
      });
    }
    return;
  }
  // Letrero en el tile de enfrente
  const letrero = MUNDO.letreros.find(l => l.pantalla === pantalla && l.x === tx && l.y === ty);
  if (letrero) { abrirDialogo([letrero.texto]); return; }
  // Puerta del Templo
  const p = MUNDO.puertaTemplo;
  if (pantalla === p.pantalla && tx === p.x && ty === p.y) {
    if (herramientas.size >= 3 && ['gancho', 'medallon', 'bomba'].every(r => reliquias.has(r))) {
      Musica.sfx('puerta');
      cambiarPantalla(p.destino, p.dx * TILE, p.dy * TILE);
    } else {
      abrirDialogo(TEXTOS.puerta_cerrada);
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
  for (const r of MUNDO.reliquias) {
    if (r.pantalla === pantalla && r.x === cx && r.y === cy && !reliquias.has(r.id)) {
      reliquias.add(r.id);
      Musica.sfx('item');
      abrirDialogo(TEXTOS['reliquia_' + r.id]);
      pintarHUD();
      return;
    }
  }
  const l = MUNDO.linterna;
  if (!linterna && l.pantalla === pantalla && l.x === cx && l.y === cy) {
    linterna = true; Musica.sfx('item'); abrirDialogo(TEXTOS.linterna); pintarHUD(); return;
  }
  for (const c of MUNDO.corazonesEscondidos) {
    if (c.pantalla === pantalla && c.x === cx && c.y === cy && !corazonesRecogidos.has(c.id)
        && !(c.secreto && !reliquias.has('medallon'))) {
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
function botinAlMorir(en) {
  const d = DATOS.enemigos[en.tipo];
  if (en.tipo === 'golem') {
    drops.push({ tipo: pocion ? 'corazon' : 'pocion', x: en.x, y: en.y, ttl: 12000 });
  } else if (Math.random() < d.probabilidadCorazon) {
    drops.push({ tipo: 'corazon', x: en.x, y: en.y, ttl: 9000 });
  }
}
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
      const d = en.esJefe ? { inmuneAlRetroceso: true } : DATOS.enemigos[en.tipo];
      if (!d.inmuneAlRetroceso) {
        const kx = en.x + Math.sign(en.x - heroe.x) * TILE * 0.6;
        const ky = en.y + Math.sign(en.y - heroe.y) * TILE * 0.6;
        if (!cajaChocaEnemigo(kx, en.y)) en.x = kx;
        if (!cajaChocaEnemigo(en.x, ky)) en.y = ky;
      }
      if (en.vida <= 0) {
        if (en.esJefe) {
          jefesDerrotados.add(en.jefeId);
          enemigos.splice(i, 1);
          Musica.sfx('estrella');
          abrirDialogo(TEXTOS.jefes[en.jefeId].derrota);
          guardar();
        } else {
          botinAlMorir(en);
          enemigos.splice(i, 1);
        }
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
    if (en.aturdidoHasta && ahora < en.aturdidoHasta) continue;
    if (en.esJefe && !en.activo) continue;
    const d = en.esJefe ? DATOS.jefes[en.jefeId] : DATOS.enemigos[en.tipo];
    const vel = d.velocidadCasillasPorSegundo * TILE * dt;
    if (en.esJefe) {
      actualizarJefe(en, dt, ahora);
    } else if (en.tipo === 'murcielago') {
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
      heroe.vida -= en.esJefe ? d.dano : d.danoAlHeroeMediosCorazones;
      Musica.sfx('dano');
      if (!reliquias.has('nivel')) {
        const kx = heroe.x - Math.sign(en.x - heroe.x) * TILE * DATOS.heroe.retrocesoAlRecibirDanoCasillas;
        const ky = heroe.y - Math.sign(en.y - heroe.y) * TILE * DATOS.heroe.retrocesoAlRecibirDanoCasillas;
        if (!cajaChoca(kx, heroe.y)) heroe.x = kx;
        if (!cajaChoca(heroe.x, ky)) heroe.y = ky;
      }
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

// ---------- Jefes (patrones de Salamans con las piezas del motor) ----------
function invocar(en, tipo, n) {
  const vivos = enemigos.filter(e => e.minion).length;
  for (let i = 0; i < n && vivos + i < 2; i++) {
    const d = DATOS.enemigos[tipo];
    let x = en.x + (i === 0 ? -40 : 40);
    if (cajaChocaEnemigo(x, en.y)) x = en.x;
    enemigos.push({ tipo, x, y: en.y, vida: d.vidaGolpesDeEspada, dirX: 0, dirY: 1,
      cambiaDir: 0, enfriamientoHasta: 0, fase: Math.random() * 6, minion: true, aturdidoHasta: 0 });
  }
}
function dispararCardinal(en) {
  for (const [vx, vy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
    proyectiles.push({ x: en.x + 10, y: en.y + 10, vx, vy, hasta: performance.now() + 2600 });
  Musica.sfx('espada');
}
function actualizarJefe(en, dt, ahora) {
  const d = DATOS.jefes[en.jefeId];
  const dx = heroe.x - en.x, dy = heroe.y - en.y;
  const dist = Math.hypot(dx, dy) || 1;
  let vel = d.velocidadCasillasPorSegundo;
  if (en.jefeId === 'maestro_renegado' && en.vida / d.vida < 0.25) vel = 1.6;
  const paso = vel * TILE * dt;
  const perseguir = () => moverEnemigo(en, (dx / dist) * paso, (dy / dist) * paso);
  if (en.jefeId === 'automata') {
    if (en.estadoPatron === 'perseguir') {
      perseguir();
      if (ahora > en.estadoHasta) { en.estadoPatron = 'quieto'; en.estadoHasta = ahora + 1000; }
    } else if (en.estadoPatron === 'quieto') {
      if (ahora > en.estadoHasta) { en.estadoPatron = 'embestida'; en.estadoHasta = ahora + 450; en.embX = dx / dist; en.embY = dy / dist; }
    } else {
      moverEnemigo(en, en.embX * TILE * 4.4 * dt, en.embY * TILE * 4.4 * dt);
      if (ahora > en.estadoHasta) { en.estadoPatron = 'perseguir'; en.estadoHasta = ahora + 4000; }
    }
  } else if (en.jefeId === 'cantero_corrupto') {
    if (!en.invocoMitad && en.vida <= d.vida / 2) { en.invocoMitad = true; invocar(en, 'slime', 2); }
    if (en.estadoPatron === 'telegrafo') {
      if (ahora > en.estadoHasta) { en.estadoPatron = 'embestida'; en.estadoHasta = ahora + 350; en.embX = dx / dist; en.embY = dy / dist; }
    } else if (en.estadoPatron === 'embestida') {
      moverEnemigo(en, en.embX * TILE * 4.2 * dt, en.embY * TILE * 4.2 * dt);
      if (ahora > en.estadoHasta) { en.estadoPatron = 'perseguir'; en.estadoHasta = ahora + 2600; }
    } else {
      perseguir();
      if (ahora > en.estadoHasta && dist < TILE * 3.4) { en.estadoPatron = 'telegrafo'; en.estadoHasta = ahora + 600; }
    }
  } else if (en.jefeId === 'guardian_sombra') {
    if (ahora > en.estadoHasta) {
      en.estadoHasta = ahora + 5000;
      const esq = [[2, 2], [13, 2], [2, 8], [13, 8]][Math.floor(Math.random() * 4)];
      en.x = esq[0] * TILE; en.y = esq[1] * TILE;
    }
    if (ahora > en.cambiaDir) {
      en.cambiaDir = ahora + 700;
      const a = Math.random() * Math.PI * 2;
      en.dirX = Math.cos(a); en.dirY = Math.sin(a);
    }
    moverEnemigo(en, en.dirX * paso, en.dirY * paso);
  } else if (en.jefeId === 'esfinge') {
    if (ahora > en.estadoHasta) {
      en.estadoHasta = ahora + 2500; en.oleadas++;
      dispararCardinal(en);
      if (en.oleadas % 3 === 0) invocar(en, 'murcielago', 2);
    }
  } else if (en.jefeId === 'maestro_renegado') {
    const f = en.vida / d.vida;
    if (f <= 0.5 && ahora > en.dispHasta) { en.dispHasta = ahora + 2800; dispararCardinal(en); }
    if (en.estadoPatron === 'telegrafo') {
      if (ahora > en.estadoHasta) {
        en.estadoPatron = 'embestida'; en.estadoHasta = ahora + 320;
        en.embX = dx / dist; en.embY = dy / dist; en.embDobles = f < 0.25 ? 1 : 0;
      }
    } else if (en.estadoPatron === 'embestida') {
      moverEnemigo(en, en.embX * TILE * 4.6 * dt, en.embY * TILE * 4.6 * dt);
      if (ahora > en.estadoHasta) {
        if (en.embDobles > 0) { en.embDobles--; en.estadoPatron = 'telegrafo'; en.estadoHasta = ahora + 250; }
        else { en.estadoPatron = 'perseguir'; en.estadoHasta = ahora + 2400; }
      }
    } else {
      perseguir();
      if (ahora > en.estadoHasta && dist < TILE * 4) { en.estadoPatron = 'telegrafo'; en.estadoHasta = ahora + 500; }
    }
  }
}
function actualizarProyectiles(dt, ahora) {
  const vel = DATOS.reliquias.proyectil.velocidadCasillasPorSegundo * TILE * dt;
  for (let i = proyectiles.length - 1; i >= 0; i--) {
    const p = proyectiles[i];
    p.x += p.vx * vel; p.y += p.vy * vel;
    const tx = Math.floor((p.x + 6) / TILE), ty = Math.floor((p.y + 6) / TILE);
    if (ahora > p.hasta || esSolido(pantalla, tx, ty)) { proyectiles.splice(i, 1); continue; }
    if (Math.abs(p.x - heroe.x) < 22 && Math.abs(p.y - heroe.y) < 22 && ahora > heroe.invulnHasta) {
      proyectiles.splice(i, 1);
      heroe.invulnHasta = ahora + DATOS.heroe.invulnerabilidadTrasDanoMs;
      heroe.vida -= DATOS.reliquias.proyectil.danoMediosCorazones;
      Musica.sfx('dano');
      if (!reliquias.has('nivel')) {
        const kx = heroe.x + p.vx * TILE * DATOS.heroe.retrocesoAlRecibirDanoCasillas;
        const ky = heroe.y + p.vy * TILE * DATOS.heroe.retrocesoAlRecibirDanoCasillas;
        if (!cajaChoca(kx, heroe.y)) heroe.x = kx;
        if (!cajaChoca(heroe.x, ky)) heroe.y = ky;
      }
      pintarHUD();
      if (heroe.vida <= 0) morir();
    }
  }
}

// ---------- Reliquias activas y elección ----------
function usarGancho(ahora) {
  if (!reliquias.has('gancho') || ahora < ganchoEnfriamientoHasta) return;
  ganchoEnfriamientoHasta = ahora + DATOS.reliquias.gancho.enfriamientoMs;
  const d = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] }[heroe.dir];
  const cx = Math.floor((heroe.x + 16) / TILE), cy = Math.floor((heroe.y + 22) / TILE);
  Musica.sfx('espada');
  for (let paso = 1; paso <= DATOS.reliquias.gancho.alcanceCasillas; paso++) {
    const tx = cx + d[0] * paso, ty = cy + d[1] * paso;
    ganchoFx = { x: tx * TILE, y: ty * TILE, hasta: ahora + 130 };
    if (esSolido(pantalla, tx, ty)) break;
    const en = enemigos.find(e => Math.floor((e.x + 16) / TILE) === tx && Math.floor((e.y + 16) / TILE) === ty);
    if (en) { if (!en.esJefe) en.aturdidoHasta = ahora + DATOS.reliquias.gancho.aturdeMs; break; }
  }
}
function ponerBomba(ahora) {
  if (!reliquias.has('bomba') || ahora < bombaEnfriamientoHasta) return;
  bombaEnfriamientoHasta = ahora + DATOS.reliquias.bomba.enfriamientoMs;
  const { tx, ty } = tileFrente();
  bombasPuestas.push({ x: tx * TILE, y: ty * TILE, explota: ahora + DATOS.reliquias.bomba.retardoMs });
  Musica.sfx('dialogo');
}
function actualizarBombas(ahora) {
  for (let i = bombasPuestas.length - 1; i >= 0; i--) {
    if (ahora < bombasPuestas[i].explota) continue;
    const b = bombasPuestas[i];
    bombasPuestas.splice(i, 1);
    Musica.sfx('golpe');
    ganchoFx = { x: b.x, y: b.y, hasta: ahora + 200 };
    for (let j = enemigos.length - 1; j >= 0; j--) {
      const en = enemigos[j];
      if (en.esJefe) continue;
      if (Math.hypot(en.x - b.x, en.y - b.y) <= DATOS.reliquias.bomba.radioCasillas * TILE) {
        en.vida -= DATOS.reliquias.bomba.danoEnemigos;
        if (en.vida <= 0) { botinAlMorir(en); enemigos.splice(j, 1); }
      }
    }
  }
}
function abrirEleccion(opciones, cb) {
  eleccion = { opciones, i: 0, cb };
  estado = 'eleccion';
  Musica.sfx('dialogo');
}
function dibujarEleccion(ahora) {
  dibujarMundo(ahora);
  ctx.fillStyle = 'rgba(10,6,24,0.94)';
  ctx.fillRect(10, ALTO * TILE - 96, ANCHO * TILE - 20, 86);
  ctx.strokeStyle = '#f0b41e'; ctx.lineWidth = 2;
  ctx.strokeRect(10, ALTO * TILE - 96, ANCHO * TILE - 20, 86);
  ctx.font = '15px system-ui, sans-serif';
  eleccion.opciones.forEach((op, i) => {
    ctx.fillStyle = i === eleccion.i ? '#ffe14d' : '#f2eee4';
    ctx.fillText((i === eleccion.i ? '▶ ' : '   ') + op, 26, ALTO * TILE - 62 + i * 24);
  });
  ctx.fillStyle = '#8a93a3'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('▲▼ elige · Enter confirma', 26, ALTO * TILE - 20);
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
  if (recienPulsado('gancho')) usarGancho(ahora);
  if (recienPulsado('bomba')) ponerBomba(ahora);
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
  for (const r of MUNDO.reliquias)
    if (r.pantalla === pantalla && !reliquias.has(r.id))
      ctx.drawImage(imgSprites[r.sprite], r.x * TILE, r.y * TILE + Math.sin(ahora / 300 + r.x) * 2);
  const l = MUNDO.linterna;
  if (!linterna && l.pantalla === pantalla) ctx.drawImage(imgSprites.linterna, l.x * TILE, l.y * TILE);
  for (const c of MUNDO.corazonesEscondidos)
    if (c.pantalla === pantalla && !corazonesRecogidos.has(c.id)
        && !(c.secreto && !reliquias.has('medallon')))
      ctx.drawImage(imgSprites.corazon, c.x * TILE, c.y * TILE + Math.sin(ahora / 280) * 2);
  const e = MUNDO.estrella;
  if (e.pantalla === pantalla) ctx.drawImage(imgSprites.estrella_dorada, e.x * TILE, e.y * TILE + Math.sin(ahora / 350) * 2);
  for (const s of MUNDO.letreros) if (s.pantalla === pantalla) dibujarLetrero(s.x * TILE, s.y * TILE);
  for (const n of MUNDO.npcs) if (n.pantalla === pantalla) ctx.drawImage(imgSprites[n.sprite], n.x * TILE, n.y * TILE);
  for (const d of drops)
    ctx.drawImage(imgSprites[d.tipo === 'corazon' ? 'corazon' : 'pocion'], d.x, d.y + Math.sin(ahora / 200) * 2);
  for (const en of enemigos) {
    if (en.esJefe) {
      if (en.estadoPatron === 'telegrafo' && Math.floor(ahora / 120) % 2 === 0) ctx.globalAlpha = 0.55;
      ctx.drawImage(imgSprites[en.sprite], en.x, en.y);
      ctx.globalAlpha = 1;
      const dj = DATOS.jefes[en.jefeId];
      ctx.fillStyle = '#160f24'; ctx.fillRect(en.x, en.y - 7, 32, 4);
      ctx.fillStyle = '#e84545'; ctx.fillRect(en.x + 1, en.y - 6, 30 * Math.max(0, en.vida / dj.vida), 2);
      continue;
    }
    const frames = SPRITE_ENEMIGO[en.tipo];
    const f = frames[Math.floor(ahora / 260 + en.fase) % frames.length];
    ctx.drawImage(imgSprites[f], en.x, en.y);
  }
  for (const p of proyectiles) {
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath(); ctx.arc(p.x + 6, p.y + 6, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath(); ctx.arc(p.x + 6, p.y + 6, 2.5, 0, 7); ctx.fill();
  }
  for (const b of bombasPuestas) {
    if (b.explota - ahora < 350 && Math.floor(ahora / 90) % 2 === 0) ctx.globalAlpha = 0.4;
    ctx.drawImage(imgSprites.bomba, b.x, b.y);
    ctx.globalAlpha = 1;
  }
  if (ganchoFx && ahora < ganchoFx.hasta) {
    ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 2;
    ctx.strokeRect(ganchoFx.x + 8, ganchoFx.y + 8, 16, 16);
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
  // Oscuridad de interiores (Cueva, Cascada, Cripta, Galería)
  if (MUNDO.oscuras.includes(pantalla)) {
    const med = reliquias.has('medallon');
    const radio = (linterna
      ? (med ? DATOS.items.medallon.radioConLinternaCasillas : DATOS.items.linterna.radioLuzConLinternaCasillas)
      : (med ? DATOS.items.medallon.radioSinLinternaCasillas : DATOS.items.linterna.radioLuzSinLinternaCasillas)) * TILE;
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
    ['plomada', herramientas.has('plomada')], ['linterna', linterna], ['pocion', pocion],
    ['gancho', reliquias.has('gancho')], ['medallon', reliquias.has('medallon')],
    ['bomba', reliquias.has('bomba')], ['nivel', reliquias.has('nivel')]
  ];
  for (const [spr, tiene] of lista) {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    if (!tiene) c.className = 'no-tiene';
    c.getContext('2d').drawImage(imgSprites[spr], 0, 0);
    iconos.appendChild(c);
  }
  document.getElementById('btn-pocion').disabled = !pocion;
  document.getElementById('btn-gancho').disabled = !reliquias.has('gancho');
  document.getElementById('btn-bomba').disabled = !reliquias.has('bomba');
}
function pintarMinimapa() {
  const mm = document.getElementById('minimapa').getContext('2d');
  mm.fillStyle = '#160b28'; mm.fillRect(0, 0, 116, 76);
  for (const [nombre, [c, f]] of Object.entries(REJILLA)) {
    const x = 2 + c * 14, y = 2 + f * 14;
    mm.fillStyle = visitadas.has(nombre) ? '#5f3d8f' : '#241538';
    mm.fillRect(x, y, 12, 12);
    if (nombre === pantalla) { mm.strokeStyle = '#ffe14d'; mm.lineWidth = 2; mm.strokeRect(x, y, 12, 12); }
  }
  if (!REJILLA[pantalla]) { // interior: punto dorado = estás bajo techo
    mm.fillStyle = '#ffe14d';
    mm.beginPath(); mm.arc(110, 70, 3, 0, 7); mm.fill();
  }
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
  } else if (estado === 'eleccion') {
    dibujarEleccion(ahora);
    if (recienPulsado('arriba')) {
      eleccion.i = (eleccion.i + eleccion.opciones.length - 1) % eleccion.opciones.length;
      Musica.sfx('dialogo');
    } else if (recienPulsado('abajo')) {
      eleccion.i = (eleccion.i + 1) % eleccion.opciones.length;
      Musica.sfx('dialogo');
    } else if (recienPulsado('hablar') || recienPulsado('ataque')) {
      const cb = eleccion.cb, idx = eleccion.i;
      eleccion = null; estado = 'juego';
      cb(idx);
    }
  } else if (estado === 'fin') {
    dibujarFin();
  } else {
    actualizarHeroe(dt, ahora);
    actualizarEnemigos(dt, ahora);
    actualizarProyectiles(dt, ahora);
    actualizarBombas(ahora);
    dibujarMundo(ahora);
  }
  recien.clear();
  requestAnimationFrame(bucle);
}
requestAnimationFrame(bucle);

// Gancho de estado para la verificación automática (solo lectura de conveniencia).
window.JUEGO = { get estado() { return estado; }, get pantalla() { return pantalla; },
  get heroe() { return heroe; }, get herramientas() { return herramientas; },
  get reliquias() { return reliquias; }, get jefesDerrotados() { return jefesDerrotados; },
  get linterna() { return linterna; }, get enemigos() { return enemigos; },
  get proyectiles() { return proyectiles; },
  ir(pan, x, y) { cambiarPantalla(pan, x * TILE, y * TILE); } };
