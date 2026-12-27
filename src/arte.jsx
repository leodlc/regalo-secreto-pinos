// Dibujos en SVG. Reciben el cuadro actual (f), así sirven animados o quietos.
import React, {useRef} from 'react';
import {spring, interpolate, random} from 'remotion';

const FPS = 30, S = 720;
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const salto = (f, config) => f < 0 ? 0 : spring({frame: f, fps: FPS, config});
export const Lienzo = ({children, ...p}) => <svg viewBox={`0 0 ${S} ${S}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" {...p}>{children}</svg>;

const Defs = () => <defs>
  <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f1113" /><stop offset=".55" stopColor="#2c2a2b" /><stop offset="1" stopColor="#5b4334" /></linearGradient>
  <radialGradient id="brasa"><stop offset="0" stopColor="#ffb055" stopOpacity=".85" /><stop offset=".4" stopColor="#e0661f" stopOpacity=".35" /><stop offset="1" stopColor="#e0661f" stopOpacity="0" /></radialGradient>
  <linearGradient id="acero" x1="0" x2="1"><stop offset="0" stopColor="#d9b48c" /><stop offset=".3" stopColor="#8b8f92" /><stop offset="1" stopColor="#3b4044" /></linearGradient>
  <linearGradient id="haz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5dfa8" stopOpacity=".55" /><stop offset="1" stopColor="#f5dfa8" stopOpacity="0" /></linearGradient>
  <linearGradient id="niebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9b3a6" stopOpacity="0" /><stop offset="1" stopColor="#b9b3a6" stopOpacity=".34" /></linearGradient>
</defs>;

const Ceniza = ({f, n = 40, sube = false, x0 = 0, ancho = S, semilla = 'c'}) => Array.from({length: n}, (_, i) => {
  const r = k => random(semilla + i + k);
  const p = (r('y') + f / (sube ? 90 + r('v') * 90 : 260 + r('v') * 260)) % 1;
  const x = x0 + r('x') * ancho + Math.sin(f / 22 + r('s') * 9) * (sube ? 22 : 12);
  return sube
    ? <circle key={i} cx={x} cy={610 - p * 480} r={1 + r('r') * 2.6} fill="#ff9a3d" opacity={(1 - p) * .95} />
    : <circle key={i} cx={x} cy={p * 760 - 20} r={1 + r('r') * 2.6} fill="#c9c2b6" opacity={.2 + r('o') * .4} />;
});

const Eclipse = ({f, x = 520, y = 170}) => <g transform={`translate(${x} ${y})`}>
  <circle r={150 + 5 * Math.sin(f / 20)} fill="url(#brasa)" />
  <circle r="58" fill="#f3a653" /><circle r="52" fill="#0b0b0c" />
  <path d="M-9 56q3 46 1 92 7-44 9-93ZM18 52q6 30 3 66 8-34 8-72Z" fill="#f3a653" opacity=".75" />
</g>;

const Torre = ({x, h, w = 46, c}) => <path transform={`translate(${x} 540)`} fill={c}
  d={`M0 0V${-h}l${w * .12}-26 ${w * .12} 26L${w / 2} ${-h - w * 1.7} ${w * .76} ${-h}l${w * .12}-26 ${w * .12} 26V0ZM${w * .38} ${-h + 74}h${w * .24}v-26l${-w * .12}-16 ${-w * .12} 16Z`} fillRule="evenodd" />;

const Ruinas = () => <g>
  {[[20, 150, 40], [74, 230, 56], [140, 120, 44], [560, 110, 40], [612, 190, 58]].map(([x, h, w], i) => <Torre key={i} x={x} h={h} w={w} c={i % 2 ? '#1a1a1c' : '#212022'} />)}
  <path d="M184 540V430q42-70 84 0V540H252V442q-26-44-52 0V540Z" fill="#212022" />
  <path d="M0 540Q180 496 380 528T720 512V720H0Z" fill="#191718" /><path d="M0 610Q220 574 440 606T720 590V720H0Z" fill="#100f10" />
  <g stroke="#0c0c0d" fill="none" strokeLinecap="round"><path d="M668 616Q650 500 676 400M664 520q-40-26-46-74M670 470q28-22 34-62M676 400q-16-28-12-54" strokeWidth="9" /></g>
</g>;

// Pinos, caballero caído en deudas. Origen en la base del tronco
export const Pinos = ({f = 0, lentes = 1, brillo = 0, corona = false, espada = true}) => <g transform="translate(-100 -224)">
  <path d={`M66 76Q20 130 ${8 + 5 * Math.sin(f / 14)} 214l20-12 12 18 18-14 16 16 26-12 26 12 16-16 18 14 12-18 20 12Q180 130 134 76Z`} fill="#5e1a14" />
  <rect x="86" y="190" width="28" height="34" fill="#38281d" />
  <path d="M100 48 164 134l-22-6-8 12-14-8-20 10-20-10-14 8-8-12-22 6Z" fill="#31493a" />
  <path d="M100 98 184 198l-26-6-10 14-20-10-28 12-28-12-20 10-10-14-26 6Z" fill="#263b2f" />
  <path d="M100 48 36 134l22-6 8 12 14-8 6-3ZM76 128 16 198l26-6 10 14 20-10 8-3Z" fill="#d6803a" opacity=".3" />
  {corona
    ? <g><path d="M58 78Q58 34 100 24q42 10 42 54v34H58Z" fill="url(#acero)" /><path d="M56 40 52 0l18 18 12-26 18 24 18-24 12 26 18-18-4 40Q100 22 56 40Z" fill="#d8a94e" /><circle cx="100" cy="24" r="6" fill="#a02a1c" /></g>
    : <g><path d="M104 20Q150-26 176 24 146 10 110 34Z" fill="#8d2417" /><path d="M56 82Q56 24 100-6q44 30 44 88v32H56Z" fill="url(#acero)" /><path d="M100-6v96" stroke="#26292c" strokeWidth="3" /></g>}
  <path d="M60 84H140V104H60Z" fill="#0a0a0b" />
  <circle cx="80" cy="94" r="5" fill="#ff8a2b" /><circle cx="120" cy="94" r="5" fill="#ff8a2b" />
  <path d="M84 120q16 9 32-3" fill="none" stroke="#0a0a0b" strokeWidth="4" strokeLinecap="round" />
  <g transform={`translate(0 ${(1 - lentes) * -430})`}>
    <path d="M48 82h104l-7 25q-4 11-17 11h-8q-13 0-16-14l-4-10-4 10q-3 14-16 14h-8q-13 0-17-11Z" fill="#050506" stroke="#4c4640" strokeWidth="1.5" />
    <path d="m63 90 15 0-9 17Zm53 0 15 0-9 17Z" fill="#ffb469" opacity=".5" />
    <path d="M145 56 149 76 169 80 149 84 145 104 141 84 121 80 141 76Z" fill="#fff" opacity={brillo} />
  </g>
  <path d="M54 144q46 34 92 0" fill="none" stroke="#d8a94e" strokeWidth="7" strokeDasharray="10 4" />
  <circle cx="100" cy="168" r="13" fill="#d8a94e" /><text x="100" y="174" textAnchor="middle" fontFamily="Georgia" fontWeight="700" fontSize="16" fill="#17130d">$1</text>
  {espada && <g transform="translate(196 222)"><path d="M-7-128H7V-8L0 10-7-8Z" fill="url(#acero)" /><path d="M-30-138H30v11H-30Z" fill="#7a5a2c" /><path d="M-4-178H4v42H-4Z" fill="#3a2a1b" /><circle cy="-182" r="8" fill="#d8a94e" /></g>}
</g>;

const Llama = ({f, a, w, h, c}) => {
  const m = Math.sin(f / 4 + a) * w * .3, k = h * (1 + .12 * Math.sin(f / 3 + a * 2));
  return <path fill={c} d={`M${-w} 0Q${-w * 1.2} ${-k * .45} ${m - w * .15} ${-k}Q${m + w * .1} ${-k * .68} ${w * .5} ${-k * .6}Q${w * 1.3} ${-k * .3} ${w} 0Q0 ${w * .35} ${-w} 0Z`} />;
};

// La hoguera: en vez de espada, un gancho de ropa clavado
const Hoguera = ({f, fuerza}) => <g>
  <circle r={270 * fuerza + 8 * Math.sin(f / 5)} cy="-50" fill="url(#brasa)" />
  <g fill="none" stroke="#8a8378" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 0V-172" /><path d="M0-172-62-128H62ZM0-172v-14q20-4 18-22-4-18-24-12" />
  </g>
  <g transform={`translate(60 -128) rotate(${7 * Math.sin(f / 13)})`}><path d="M0 0V14" stroke="#c9c2b6" strokeWidth="2" /><path d="M-15 24 0 12 15 24V62H-15Z" fill="#d9cba8" /><text y="48" textAnchor="middle" fontFamily="Georgia" fontWeight="700" fontSize="12" fill="#8d2417">$4999</text></g>
  <path d="M-86 14Q-60-22 0-20T86 14Z" fill="#2c2724" />
  <g stroke="#b9ad98" strokeWidth="8" strokeLinecap="round"><path d="M-64 8-22-8M20-6 62 10M-30 12 26 4" /></g>
  <g transform={`scale(${fuerza})`}><Llama f={f} a={0} w={46} h={132} c="#b9390f" /><Llama f={f} a={2} w={32} h={98} c="#ee7a1f" /><Llama f={f} a={4} w={17} h={58} c="#ffd27a" /></g>
</g>;

export const EscenaHoguera = ({f}) => {
  const fuerza = .22 + .78 * salto(f - 40, {damping: 10, stiffness: 60});
  const lentes = salto(f - 92, {damping: 11, stiffness: 100});
  return <Lienzo role="img" aria-label="Un pino con armadura y lentes de sol descansa junto a una hoguera con un gancho de ropa clavado"><Defs />
    <rect width={S} height={S} fill="url(#cielo)" /><Eclipse f={f} /><Ruinas />
    <Ceniza f={f} />
    <g transform="translate(470 640)"><Hoguera f={f} fuerza={fuerza} /></g>
    <ellipse cx="220" cy="652" rx="150" ry="14" fill="#000" opacity=".5" />
    <g transform={`translate(220 ${652 + 2 * Math.sin(f / 16)}) scale(1.55)`}><Pinos f={f} lentes={lentes} brillo={interpolate(f, [112, 120, 136], [0, 1, 0], lim)} /></g>
    {f > 40 && <Ceniza f={f} n={26} sube x0={390} ancho={160} semilla="b" />}
  </Lienzo>;
};

// Poses del combate. g: giro de la tarjeta, r: giro de Pinos, d: cuadros que tarda en llegar
const POSES_JEFE = {
  calma: {g: 0, x: 0, y: 0, d: 16}, aviso: {g: -20, x: -6, y: -18, d: 12},
  golpe: {g: -132, x: -120, y: 60, d: 5}, herido: {g: 14, x: 34, y: 6, d: 5}
};
const POSES_PINOS = {
  quieto: {x: 110, y: 706, r: 0, d: 12}, rodar: {x: 440, y: 706, r: 360, d: 12}, atacar: {x: 290, y: 690, r: 20, d: 5},
  rezar: {x: 110, y: 706, r: 0, d: 5}, caido: {x: 270, y: 650, r: -82, d: 6}
};
function usePose(tabla, nombre, f, fijo) {
  const m = useRef({nombre, desde: tabla[nombre], t: f});
  const actual = () => {
    const a = m.current.desde, b = tabla[m.current.nombre];
    const p = fijo ? 1 : Math.min(1, (f - m.current.t) / b.d), k = 1 - (1 - p) ** 2;
    return Object.fromEntries(Object.keys(b).map(c => [c, a[c] + (b[c] - a[c]) * k]));
  };
  if (m.current.nombre !== nombre) m.current = {nombre, desde: actual(), t: f};
  return actual();
}

// El jefe: su cabeza es un banco y su espada, una tarjeta de crédito
export const EscenaJefe = ({f, jefe = 'calma', pinos = 'quieto', ahora = false, fijo = false}) => {
  const J = usePose(POSES_JEFE, jefe, f, fijo), P = usePose(POSES_PINOS, pinos, f, fijo);
  const y = 6 * Math.sin(f / 18) + J.y, g = 4 * Math.sin(f / 24) + J.g;
  const brazo = <g transform={`rotate(${g} 560 420)`}>
    <path d="M480 330Q560 350 580 440l-34 20Q520 390 460 390Z" fill="#33373a" />
    <g transform="translate(572 448) rotate(14)">
      {ahora && <ellipse cy="-190" rx="150" ry="240" fill="url(#brasa)" />}
      <path d="M-7-20H7V54H-7Z" fill="#4a3421" /><path d="M-52-34H52v16H-52Z" fill="#7a5a2c" />
      <path d="M-46-34V-330L-30-352 46-330V-34Z" fill={ahora ? '#e2401f' : '#8d2417'} /><path d="M-46-34V-330L-30-352-24-34Z" fill={ahora ? '#ffb055' : '#c4452c'} />
      <path d="M-14-300h34v26h-34Z" fill="#d8a94e" /><path d="M-14-287h34M3-300v26" stroke="#7a5a2c" strokeWidth="2" />
      <text transform="translate(8 -250) rotate(90)" fontFamily="monospace" fontWeight="700" fontSize="22" fill="#f0dcc0">0000 DEBES 0000</text>
      {ahora && <path transform="translate(-20 -335) scale(1.6)" d="M0-34 6-6 34 0 6 6 0 34-6 6-34 0-6-6Z" fill="#fff" />}
    </g>
  </g>;
  return <Lienzo role="img" aria-label="Un caballero gigante con cabeza de banco levanta una tarjeta de crédito como espada"><Defs />
    <rect width={S} height={S} fill="url(#cielo)" />
    {[0, 240, 480].map(x => <path key={x} transform={`translate(${x} 0)`} d="M0 720V250Q120 40 240 250V720H206V270Q120 116 34 270V720Z" fill="#17171a" />)}
    <circle cx="360" cy="240" r="330" fill="url(#brasa)" opacity=".7" />
    <g transform={`translate(${J.x} ${y})`}>
      <path d="M210 330Q90 520 70 720H650Q630 520 510 330Z" fill="#241313" /><path d="M260 330Q220 520 236 720H484Q500 520 460 330Z" fill="#2b2e31" />
      <path d="M268 420H452M258 500H462M250 580H470" stroke="#101113" strokeWidth="7" />
      <circle cx="360" cy="460" r="34" fill="#d8a94e" /><text x="360" y="476" textAnchor="middle" fontFamily="Georgia" fontWeight="700" fontSize="44" fill="#1a1410">$</text>
      {jefe !== 'golpe' && brazo}
      <path d="M240 330Q160 350 138 450l36 18Q196 394 262 392Z" fill="#33373a" />
      <path d="M170 392Q176 300 280 312L262 392ZM550 392Q544 300 440 312L458 392Z" fill="#474c50" /><path d="m196 326-26-54 56 40ZM524 326l26-54-56 40Z" fill="#6b7074" />
      <path d="M244 176 360 96 476 176v18H244Z" fill="#8b867b" /><circle cx="360" cy="154" r="19" fill="#17171a" /><text x="360" y="163" textAnchor="middle" fontFamily="Georgia" fontWeight="700" fontSize="26" fill="#ff9a3d">%</text>
      <path d="M258 194H462V310H258Z" fill="#0b0b0c" />
      {[262, 312, 382, 432].map(x => <path key={x} d={`M${x} 194h26v116h-26Z`} fill="#77736a" />)}
      <path d="M242 306H478v18H242Z" fill="#8b867b" />
      {[300, 420].map(x => <ellipse key={x} cx={x} cy="244" rx="8" ry={11 + 2 * Math.sin(f / 6)} fill="#ff7a1f" />)}
      <path d="M344 282h32" stroke="#ff7a1f" strokeWidth="5" />
    </g>
    {jefe === 'golpe' && <g transform={`translate(${J.x} ${y})`}>{brazo}</g>}
    <rect y="440" width={S} height="280" fill="url(#niebla)" />
    <Ceniza f={f} n={34} /><Ceniza f={f} n={18} sube ancho={S} semilla="j" />
    {pinos === 'rezar' && <circle cx="110" cy="620" r={110 + 10 * Math.sin(f / 3)} fill="url(#haz)" />}
    <g transform={`translate(${P.x} ${P.y}) scale(.72) rotate(${P.r} 0 ${pinos === 'caido' ? 0 : -90})`}><Pinos f={f} /></g>
  </Lienzo>;
};

// Final: el trono está hecho de bolsas y cajas de zapatos
export const EscenaTrono = ({f}) => <Lienzo role="img" aria-label="El pino con corona y lentes en un trono hecho de cajas de zapatos y bolsas de compras"><Defs />
  <rect width={S} height={S} fill="url(#cielo)" /><Ruinas />
  <path d={`M${290 + 8 * Math.sin(f / 30)} 0H430L590 720H130Z`} fill="url(#haz)" /><Eclipse f={f} x={360} y={150} />
  <g stroke="#0d0c0c" strokeWidth="4">
    {[[214, 250, 292, 80, '#4b3b2b'], [226, 330, 268, 80, '#5a4732'], [206, 410, 308, 90, '#43352a'], [160, 500, 116, 70, '#5a4732'], [444, 500, 116, 70, '#4b3b2b'], [146, 570, 428, 92, '#3b2f26']].map(([x, y, w, h, c], i) =>
      <g key={i}><rect x={x} y={y} width={w} height={h} fill={c} /><path d={`M${x} ${y + 20}h${w}`} /></g>)}
    <path d="M206 250V168h64v82ZM450 250V158h64v92Z" fill="#8d2417" /><path d="M222 168q16-44 32 0M466 158q16-44 32 0" fill="none" stroke="#c9b68e" />
  </g>
  <g fontFamily="Georgia" fontWeight="700" fontSize="24" fill="#d9cba8" textAnchor="middle"><text x="238" y="220">$$$</text><text x="482" y="214">$$$</text></g>
  <g transform={`translate(360 ${612 + 3 * Math.sin(f / 14)}) scale(1.55) rotate(${1.5 * Math.sin(f / 20)})`}><Pinos f={f} corona brillo={Math.max(0, Math.sin(f / 18)) ** 8} /></g>
  <Ceniza f={f} n={30} /><Ceniza f={f} n={24} sube ancho={S} semilla="t" />
</Lienzo>;
