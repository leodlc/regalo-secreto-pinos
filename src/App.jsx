import React, {useEffect, useRef, useState} from 'react';
import {Player} from '@remotion/player';
import {useCurrentFrame} from 'remotion';
import {EscenaHoguera, EscenaJefe, EscenaTrono} from './arte.jsx';
import {PORTADA, HOGUERA, BOTIN, JEFE, MIMICOS, FINAL, DIPLOMA} from './textos.js';
import {suena, ambiente, alternarMudo} from './sonido.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dinero = n => '$' + n.toLocaleString('en-US');

// Remotion reproduce la escena en vivo; con "reducir movimiento" queda fija
const Animada = ({escena: E}) => <E f={useCurrentFrame()} />;
const Escena = ({de, className = ''}) => <div className={'escena ' + className}>
  {quieto ? React.createElement(de, {f: 170}) :
    <Player component={Animada} inputProps={{escena: de}} durationInFrames={54000} fps={30} compositionWidth={720} compositionHeight={720} autoPlay loop initiallyMuted style={{width: '100%', height: '100%'}} />}
</div>;

const Titulo = ({children}) => {
  const r = useRef();
  useEffect(() => { scrollTo(0, 0); r.current.focus({preventScroll: true}); }, []);
  return <h1 ref={r} tabIndex={-1}>{children}</h1>;
};

const Barra = ({valor, tipo, nombre}) => <div className={'barra ' + tipo} role="img" aria-label={`${nombre}: ${Math.round(valor)}%`}><i style={{width: valor + '%'}} /></div>;

const Portada = ({entrar}) => <button className="portada" onClick={entrar}>
  <span className="portada-titulo">{PORTADA.titulo}</span>
  <span className="portada-toca">{PORTADA.boton}</span>
  <span className="tenue">{PORTADA.nota}</span>
</button>;

function Hoguera({ir}) {
  return <section>
    <Escena de={EscenaHoguera} />
    <Titulo>{HOGUERA.titulo}</Titulo>
    <p>{HOGUERA.texto}</p>
    <button onClick={() => { suena('hoguera'); ir(1, HOGUERA.letrero, 'fuego'); }}>{HOGUERA.boton}</button>
  </section>;
}

function Botin({ir}) {
  const total = BOTIN.burlas.length;
  const pista = useRef(), boton = useRef(), ultima = useRef(0), n = useRef(0);
  const [e, setE] = useState({n: 0, x: null, y: null, giro: 0});

  function rodar() {
    const p = pista.current, b = boton.current;
    const mx = b.offsetWidth / 2 + 8, my = b.offsetHeight / 2 + 8, h = p.clientHeight;
    // Al rendirse se queda al centro, porque su texto es más largo
    const x = n.current + 1 === total ? p.clientWidth / 2 : mx + Math.random() * Math.max(0, p.clientWidth - 2 * mx);
    const y = b.offsetTop > h / 2 || (b.offsetTop === h / 2 && Math.random() < .5) ? my : h - my;
    n.current++;
    ultima.current = Date.now();
    suena(n.current === total ? 'rendirse' : 'rodar');
    setE(v => ({n: n.current, x, y, giro: v.giro + (x > b.offsetLeft ? 360 : -360)}));
  }
  const puede = () => n.current < total && Date.now() - ultima.current > 250;

  return <section>
    <Titulo>{BOTIN.titulo}</Titulo>
    <div className="objeto">
      <h2>{BOTIN.nombre}</h2>
      <p className="tenue">{BOTIN.tipo}</p>
      <dl>{BOTIN.atributos.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="leyenda">{BOTIN.leyenda}</p>
    </div>
    <Barra tipo="aguante" nombre="Aguante" valor={100 - e.n / total * 100} />
    <div className="pista" ref={pista}>
      <button ref={boton} className="huye"
        style={{left: e.x ?? '50%', top: e.y ?? '50%', transform: `translate(-50%,-50%) rotate(${e.giro}deg)`}}
        onPointerEnter={ev => { if (ev.pointerType === 'mouse' && puede()) rodar(); }}
        onPointerDown={ev => { if (puede()) { ev.preventDefault(); rodar(); } }}
        onClick={() => {
          if (Date.now() - ultima.current < 450) return; // el mismo toque que lo hizo rodar
          if (n.current < total) rodar(); else { suena('reliquia'); ir(2); }
        }}>{e.n === total ? BOTIN.botonRendido : BOTIN.boton}</button>
    </div>
    <p className="mensaje" aria-live="polite">{e.n ? BOTIN.burlas[e.n - 1] : BOTIN.inicio}</p>
  </section>;
}

function Jefe({ir, mostrar}) {
  const turnos = JEFE.ataques.length;
  const [turno, setTurno] = useState(0);
  const [linea, setLinea] = useState(null);
  const usos = useRef({});
  const muerto = turno === turnos;
  const deuda = JEFE.deuda + JEFE.ataques.slice(0, turno).reduce((s, a) => s + a[1], 0);
  useEffect(() => { ambiente('jefe'); return () => ambiente('calma'); }, []);

  function actuar(accion) {
    const i = usos.current[accion] = (usos.current[accion] ?? -1) + 1, frases = JEFE.acciones[accion];
    setLinea([frases[i % frases.length], ...JEFE.ataques[turno]]);
    setTurno(turno + 1);
    suena(turno + 1 === turnos ? 'morir' : 'golpe');
    if (turno + 1 === turnos) mostrar(JEFE.letrero, 'sangre');
  }
  return <section>
    <Escena key={turno ? 'g' + turno : 'g'} de={EscenaJefe} className={turno ? 'sacude' : ''} />
    <Titulo>{JEFE.titulo}</Titulo>
    <div className="vidas">
      <p><span>Tu deuda</span><strong>{dinero(deuda)}</strong></p><Barra tipo="jefe" nombre="Vida del jefe" valor={100} />
      <p><span>Tu vida</span></p><Barra tipo="vida" nombre="Tu vida" valor={100 - turno / turnos * 100} />
    </div>
    <div className="mensaje alto" aria-live="polite">
      {muerto ? <p>{JEFE.muerte}</p> : linea ? <><p>{linea[0]}</p><p className="dano">{linea[1]}: +{dinero(linea[2])}</p></> : <p>{JEFE.inicio}</p>}
    </div>
    {muerto
      ? <button onClick={() => { suena('hoguera'); ir(3); }}>{JEFE.boton}</button>
      : <div className="acciones">{Object.keys(JEFE.acciones).map(a => <button key={a} onClick={() => actuar(a)}>{a}</button>)}</div>}
  </section>;
}

function Mimicos({ir}) {
  const [marcadas, setMarcadas] = useState([]);
  const [mordidas, setMordidas] = useState([]);
  const [fallos, setFallos] = useState(0);
  const [msj, setMsj] = useState(MIMICOS.inicio);
  const [listo, setListo] = useState(false);
  const espera = useRef();
  useEffect(() => () => clearTimeout(espera.current), []);

  function abrir() {
    setMordidas(marcadas);
    setMarcadas([]);
    if (marcadas.length && fallos < 2) {
      suena('mordida');
      setMsj(fallos ? MIMICOS.fallo2 : MIMICOS.fallo1);
      setFallos(fallos + 1);
      return;
    }
    suena(marcadas.length ? 'mordida' : 'reliquia');
    setMsj(marcadas.length ? MIMICOS.lastima : MIMICOS.acierto);
    setListo(true);
    espera.current = setTimeout(() => { suena('final'); ir(4, FINAL.letrero, 'oro'); }, 2600);
  }
  const alternar = i => {
    suena('marcar');
    setMordidas([]);
    setMarcadas(m => m.includes(i) ? m.filter(x => x !== i) : [...m, i]);
  };
  return <section>
    <Titulo>{MIMICOS.titulo}</Titulo>
    <p>{MIMICOS.texto}</p>
    <div className="rejilla">{MIMICOS.prendas.map(([icono, nombre, precio], i) =>
      <button key={nombre} disabled={listo} aria-pressed={marcadas.includes(i)} className={mordidas.includes(i) ? 'mimico' : ''} onClick={() => alternar(i)}>
        <span aria-hidden="true">{icono}</span>{nombre}<small>{precio}</small>
      </button>)}</div>
    <p className="mensaje" aria-live="polite">{msj}</p>
    <button disabled={listo} onClick={abrir}>{MIMICOS.boton}</button>
  </section>;
}

export const Pergamino = () => <div className="pergamino">
  <p>{DIPLOMA.encabezado}</p>
  <h2>{DIPLOMA.nombre}</h2>
  <p className="cargo">{DIPLOMA.titulo[0]}</p>
  <p><strong>{DIPLOMA.titulo[1]}</strong></p>
  <p>{DIPLOMA.motivo}</p>
  <p className="nota">{DIPLOMA.validez}</p>
  <div className="firmas">{DIPLOMA.firmas.map(x => <small key={x}>{x}</small>)}</div>
  <small>{DIPLOMA.fecha}</small>
</div>;

function Final({ir}) {
  return <section>
    <Titulo>{FINAL.titulo}</Titulo>
    <p>{FINAL.texto}</p>
    <Escena de={EscenaTrono} />
    <Pergamino />
    <p>{FINAL.despedida}</p>
    <a className="boton" href="diploma-pinos-souls.pdf" download="Diploma de Pinos, el Sin Fondos.pdf" onClick={() => suena('monedas')}>{FINAL.descargar}</a>
    <button className="discreto" onClick={() => { suena('boton'); ir(0); }}>{FINAL.otra}</button>
    <p className="tenue">{FINAL.aviso}</p>
  </section>;
}

// Vista para imprimir: abre la página con ?pdf
export const HojaPdf = () => <main className="hoja"><div className="retrato"><EscenaTrono f={28} /></div><Pergamino /></main>;

const PANTALLAS = [Hoguera, Botin, Jefe, Mimicos, Final];
// Para revisar pantallas sin jugar todo: npm run dev y abre /?libre (no funciona en la versión publicada)
const LIBRE = import.meta.env.DEV && new URLSearchParams(location.search).has('libre');
const NOMBRES = ['Hoguera', 'Botín', 'Jefe', 'Mímicos', 'Final'];

export default function App() {
  const [dentro, setDentro] = useState(false);
  const [n, setN] = useState(0);
  const [visto, setVisto] = useState(0); // la pantalla más lejana a la que ha llegado
  const [letrero, setLetrero] = useState(null);
  const cambio = useRef(), cierre = useRef();
  const [mudo, setMudo] = useState(false);
  const mostrar = (texto, tono) => { setLetrero({texto, tono}); clearTimeout(cierre.current); cierre.current = setTimeout(() => setLetrero(null), 3000); };
  const ir = (a, texto, tono) => {
    clearTimeout(cambio.current);
    const pasar = () => { setN(a); setVisto(v => Math.max(v, a)); };
    if (!texto) return pasar();
    mostrar(texto, tono);
    cambio.current = setTimeout(pasar, 900); // cambia de pantalla detrás del letrero
  };
  const abierto = LIBRE || visto === PANTALLAS.length - 1; // se abre al recibir el diploma
  const Pantalla = PANTALLAS[n];
  if (!dentro) return <Portada entrar={() => { suena('hoguera'); setDentro(true); }} />;
  return <>
    <button className="mudo" aria-label="Silenciar" aria-pressed={mudo} onClick={() => setMudo(alternarMudo())}>{mudo ? '🔇' : '🔊'}</button>
    <main><Pantalla key={n} ir={ir} mostrar={mostrar} /></main>
    {letrero && <div className={'letrero ' + letrero.tono} role="status"><span>{letrero.texto}</span></div>}
    <nav className="viajes" aria-label={abierto ? 'Viajar a otra pantalla' : 'Viajes bloqueados hasta recibir el diploma'}>{NOMBRES.map((x, i) =>
      <button key={x} disabled={!abierto} aria-current={i === n ? 'page' : undefined} onClick={() => { suena('boton'); ir(i); }}>
        {abierto || i <= visto ? x : '???'}{!abierto && i !== n && <span aria-hidden="true"> 🔒</span>}
      </button>)}</nav>
  </>;
}
