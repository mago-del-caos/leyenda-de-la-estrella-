// musica.js — Música y efectos generados por código (WebAudio), sin archivos externos.
// Aracknia 🕷️ para «La Leyenda de la Estrella» v2.
'use strict';

const Musica = (() => {
  let ctx = null, master = null, gainMusica = null, gainSfx = null;
  let temaActual = null, paso = 0, siguienteNota = 0, timer = null;
  // localStorage puede lanzar en WebViews con cookies bloqueadas: jamás debe tumbar el juego.
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };
  let silencio = storage.get('leyenda_silencio') === '1';

  function iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = silencio ? 0 : 0.9; master.connect(ctx.destination);
    gainMusica = ctx.createGain(); gainMusica.gain.value = 0.30; gainMusica.connect(master);
    gainSfx = ctx.createGain(); gainSfx.gain.value = 0.5; gainSfx.connect(master);
    siguienteNota = ctx.currentTime + 0.1;
    timer = setInterval(programar, 90);
  }

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function tono(dest, freq, t, dur, tipo, vol, deslizaA) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t);
    if (deslizaA) o.frequency.exponentialRampToValueAtTime(deslizaA, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // Temas: bpm, y dos vueltas de 32 pasos (0 = silencio). Melodía triangle, bajo sine.
  const TEMAS = {
    aldea: { bpm: 92,
      mel: [72,0,76,0, 79,0,76,0, 81,0,79,0, 76,0,0,0, 74,0,76,0, 79,0,76,0, 72,0,0,0, 0,0,0,0],
      bajo: [48,0,0,0, 55,0,0,0, 53,0,0,0, 55,0,0,0, 50,0,0,0, 55,0,0,0, 48,0,0,0, 43,0,0,0] },
    aventura: { bpm: 116,
      mel: [69,0,72,0, 76,0,72,0, 74,0,76,0, 79,0,0,0, 77,0,76,0, 74,0,72,0, 74,0,0,0, 69,0,0,0],
      bajo: [45,0,45,0, 52,0,45,0, 41,0,41,0, 48,0,41,0, 43,0,43,0, 50,0,43,0, 45,0,45,0, 40,0,0,0] },
    templo: { bpm: 72,
      mel: [74,0,0,0, 77,0,0,0, 81,0,0,0, 79,0,77,0, 74,0,0,0, 0,0,0,0, 72,0,0,0, 0,0,0,0],
      bajo: [38,0,0,0, 0,0,0,0, 41,0,0,0, 0,0,0,0, 38,0,0,0, 0,0,0,0, 36,0,0,0, 0,0,0,0] },
    cueva: { bpm: 60,
      mel: [62,0,0,0, 0,0,65,0, 0,0,0,0, 60,0,0,0, 0,0,0,0, 63,0,0,0, 0,0,0,0, 0,0,0,0],
      bajo: [38,0,0,0, 0,0,0,0, 38,0,0,0, 0,0,0,0, 36,0,0,0, 0,0,0,0, 38,0,0,0, 0,0,0,0] },
    titulo: { bpm: 84,
      mel: [76,0,0,79, 0,0,81,0, 84,0,81,0, 79,0,0,0, 77,0,76,0, 74,0,76,0, 79,0,0,0, 0,0,0,0],
      bajo: [52,0,0,0, 48,0,0,0, 45,0,0,0, 48,0,0,0, 41,0,0,0, 43,0,0,0, 40,0,0,0, 43,0,0,0] },
  };

  function programar() {
    if (!ctx || !temaActual) return;
    const tema = TEMAS[temaActual]; if (!tema) return;
    const durPaso = 60 / tema.bpm / 2; // corcheas
    while (siguienteNota < ctx.currentTime + 0.22) {
      const i = paso % 32;
      const m = tema.mel[i], b = tema.bajo[i];
      if (m) tono(gainMusica, midiHz(m), siguienteNota, durPaso * 1.8, 'triangle', 0.5);
      if (b) tono(gainMusica, midiHz(b), siguienteNota, durPaso * 2.6, 'sine', 0.65);
      siguienteNota += durPaso;
      paso++;
    }
  }

  function tema(nombre) {
    if (temaActual === nombre) return;
    temaActual = nombre; paso = 0;
    if (ctx) siguienteNota = Math.max(siguienteNota, ctx.currentTime + 0.05);
  }

  function sfx(nombre) {
    if (!ctx || silencio) return;
    const t = ctx.currentTime;
    switch (nombre) {
      case 'espada': tono(gainSfx, 900, t, 0.12, 'square', 0.25, 220); break;
      case 'golpe': tono(gainSfx, 300, t, 0.1, 'square', 0.3, 140); break;
      case 'dano': tono(gainSfx, 220, t, 0.22, 'sawtooth', 0.3, 70); break;
      case 'corazon': tono(gainSfx, 880, t, 0.1, 'sine', 0.4); tono(gainSfx, 1320, t + 0.09, 0.16, 'sine', 0.4); break;
      case 'dialogo': tono(gainSfx, 660, t, 0.05, 'square', 0.12); break;
      case 'item': [523, 659, 784, 1047].forEach((f, i) => tono(gainSfx, f, t + i * 0.07, 0.14, 'triangle', 0.35)); break;
      case 'puerta': [196, 262, 330, 392].forEach((f, i) => tono(gainSfx, f, t + i * 0.11, 0.3, 'triangle', 0.35)); break;
      case 'estrella': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tono(gainSfx, f, t + i * 0.1, 0.35, 'triangle', 0.35)); break;
      case 'pocion': [392, 523, 659].forEach((f, i) => tono(gainSfx, f, t + i * 0.06, 0.12, 'sine', 0.35)); break;
      case 'muerte': [440, 415, 392, 370].forEach((f, i) => tono(gainSfx, f, t + i * 0.16, 0.22, 'triangle', 0.3)); break;
    }
  }

  function alternarSilencio() {
    silencio = !silencio;
    storage.set('leyenda_silencio', silencio ? '1' : '0');
    if (master && ctx) master.gain.linearRampToValueAtTime(silencio ? 0 : 0.9, ctx.currentTime + 0.1);
    return silencio;
  }

  return { iniciar, tema, sfx, alternarSilencio, get silencio() { return silencio; } };
})();
