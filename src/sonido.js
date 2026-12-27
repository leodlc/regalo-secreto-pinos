// Todo el sonido se genera aquí. La música es "Jingle Bells" (1857, dominio público) en tono menor.
let ac, maestro, musica, eco, buf, idx = 0, tNota = 0, pulso = 0, modo = 'calma', mudo = false;

const hz = m => 440 * 2 ** ((m - 69) / 12);
const MITAD = [[63,1],[63,1],[63,2],[63,1],[63,1],[63,2],[63,1],[67,1],[60,1.5],[62,.5],[63,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[63,1],[63,1],[63,.5],[63,.5]];
const CANCION = [...MITAD, [63,1],[62,1],[62,1],[63,1],[62,2],[67,2], ...MITAD, [67,1],[67,1],[65,1],[62,1],[60,4]];
const BAJOS = [36,36,36,36,41,36,38,43, 36,36,36,36,41,36,43,36];

function tono(f, {t = 0, d = .3, v = .2, tipo = 'sine', a = f, ataque = .01, corte = 0, salida = maestro} = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t0 = Math.max(ac.currentTime, t);
  o.type = tipo;
  o.frequency.setValueAtTime(f, t0); o.frequency.exponentialRampToValueAtTime(a, t0 + d);
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + ataque); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
  let nodo = o;
  if (corte) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; nodo = o.connect(q); }
  nodo.connect(g); g.connect(salida); g.connect(eco);
  o.start(t0); o.stop(t0 + d + .05);
}
function ruido({t = ac.currentTime, d = .2, v = .3, f = 800, a = f, q = 1, salida = maestro} = {}) {
  const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  n.buffer = buf; b.type = 'bandpass'; b.Q.value = q;
  b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(a, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  n.connect(b).connect(g).connect(salida);
  n.start(t, Math.random()); n.stop(t + d);
}
function campana(m, v = .2, t = ac.currentTime) {
  [[1, 1], [2.01, .5], [2.76, .35], [5.4, .12]].forEach(([k, w]) => tono(hz(m) * k, {t, d: 3.2 / k ** .4, v: v * w}));
}

function secuenciar() {
  if (ac.state !== 'running') return;
  if (Math.random() < .3) ruido({d: .03, v: .08 + Math.random() * .1, f: 1500 + Math.random() * 3000, salida: musica}); // leña
  const P = 60 / (modo === 'jefe' ? 150 : 80);
  if (tNota < ac.currentTime) tNota = ac.currentTime + .05;
  while (tNota < ac.currentTime + .5) {
    const [m, n] = CANCION[idx], d = n * P;
    for (const [k, v] of [[0, .12], [.07, .1], [12, .035]]) tono(hz(m + k), {t: tNota, d: d + .35, v, tipo: 'sawtooth', ataque: .05, corte: modo === 'jefe' ? 1700 : 1000, salida: musica});
    for (let k = 0; k < n; k++) {
      const b = pulso + k, tb = tNota + k * P;
      if (b % 1) continue;
      if (b % 4 === 0) { const r = BAJOS[(b / 4) % 16]; [0, 7, 12].forEach(i => tono(hz(r + i), {t: tb, d: P * 4, v: .11, tipo: 'sawtooth', ataque: .12, corte: 420, salida: musica})); }
      if (b % 16 === 0) campana(48, .13, tb);
      if (modo === 'jefe') tono(b % 2 ? 90 : 130, {t: tb, a: 42, d: .22, v: b % 2 ? .22 : .4, salida: musica});
    }
    pulso = (pulso + n) % 64; tNota += d; idx = (idx + 1) % CANCION.length;
  }
}

export function despertar() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    maestro = ac.createGain(); maestro.gain.value = mudo ? 0 : .8;
    musica = ac.createGain(); musica.gain.value = 1.1; musica.connect(maestro);
    const R = ac.sampleRate;
    buf = ac.createBuffer(1, R * 2, R);
    const c = buf.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
    const imp = ac.createBuffer(2, R * 2.4, R);  // eco de catedral
    for (let k = 0; k < 2; k++) { const x = imp.getChannelData(k); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3; }
    const conv = ac.createConvolver(); conv.buffer = imp;
    eco = ac.createGain(); eco.gain.value = .22; eco.connect(conv).connect(maestro);
    maestro.connect(ac.createDynamicsCompressor()).connect(ac.destination);
    setInterval(secuenciar, 120);
    if (import.meta.env.DEV) window.__audio = {ac, maestro, SONIDOS};
  }
  if (ac.state !== 'running') ac.resume();
}
const bajar = s => { const t = ac.currentTime; musica.gain.setTargetAtTime(.05, t, .05); musica.gain.setTargetAtTime(1.1, t + s, .5); };

const SONIDOS = {
  hoguera: () => { ruido({d: 1.1, v: .7, f: 250, a: 1800, q: .6}); campana(60, .22, ac.currentTime + .25); },
  boton: () => campana(72, .12),
  rodar: () => ruido({d: .28, v: .6, f: 1600, a: 350, q: .8}),
  rendirse: () => { ruido({d: .12, v: .5, f: 3200, q: 4}); tono(240, {a: 70, d: .6, v: .3, tipo: 'triangle'}); },
  reliquia: () => [67, 72, 75, 79].forEach((m, i) => campana(m, .12, ac.currentTime + i * .1)),
  golpe: () => { ruido({d: .1, v: .6, f: 4200, a: 2500, q: 3}); tono(150, {a: 45, d: .35, v: .55}); },
  aviso: () => { ruido({d: .7, v: .3, f: 200, a: 1500, q: 2}); tono(70, {a: 150, d: .8, v: .25, tipo: 'sawtooth', ataque: .3, corte: 500}); },
  ahora: () => tono(1560, {d: .16, v: .22, tipo: 'triangle'}),
  contra: () => { ruido({d: .14, v: .7, f: 5200, a: 3000, q: 6}); tono(1240, {a: 1180, d: .6, v: .2, tipo: 'triangle'}); tono(1870, {d: .4, v: .1}); },
  rezo: () => { [72, 76, 79].forEach((m, i) => campana(m, .1, ac.currentTime + i * .09)); tono(400, {t: ac.currentTime + .6, a: 110, d: .5, v: .22, tipo: 'triangle'}); },
  morir: () => { bajar(3.6); campana(36, .5); [43, 42, 36].forEach((m, i) => tono(hz(m), {t: ac.currentTime + i * .55, d: 1.6, v: .28, tipo: 'sawtooth', ataque: .08, corte: 700})); },
  marcar: () => ruido({d: .05, v: .5, f: 900, q: 5}),
  mordida: () => { [0, .11].forEach(k => ruido({t: ac.currentTime + k, d: .07, v: .7, f: 700, q: 3})); tono(110, {a: 60, d: .4, v: .3, tipo: 'sawtooth', corte: 600}); },
  final: () => { bajar(2.6); [48, 55, 60, 64, 67, 72].forEach((m, i) => tono(hz(m), {t: ac.currentTime + i * .1, d: 3, v: .12, tipo: 'sawtooth', ataque: .15, corte: 1500})); campana(60, .25, ac.currentTime + .6); },
  monedas: () => [96, 100, 103].forEach((m, i) => tono(hz(m), {t: ac.currentTime + i * .07, d: .5, v: .16}))
};
export const suena = n => { if (ac && !mudo) SONIDOS[n](); };
export const ambiente = m => { modo = m; };
export function alternarMudo() {
  mudo = !mudo;
  if (ac) maestro.gain.setTargetAtTime(mudo ? 0 : .8, ac.currentTime, .03);
  return mudo;
}
document.addEventListener('click', despertar, true);
document.addEventListener('visibilitychange', () => ac && (document.hidden ? ac.suspend() : ac.resume()));
