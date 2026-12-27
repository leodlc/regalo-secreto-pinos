import React, {useEffect, useRef, useState} from 'react';
import {Player} from '@remotion/player';
import {useCurrentFrame} from 'remotion';
import {EscenaHoguera, EscenaJefe, EscenaTrono} from './arte.jsx';
import {PORTADA, HOGUERA, BOTIN, JEFE, MIMICOS, FINAL, DIPLOMA} from './textos.js';
import {suena, ambiente, alternarMudo} from './sonido.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dinero = n => '$' + n.toLocaleString('en-US');

// Remotion reproduce la escena en vivo; con "reducir movimiento" queda fija
const Animada = ({escena: E, ...datos}) => <E f={useCurrentFrame()} {...datos} />;
const Escena = ({de, className = '', ...datos}) => <div className={'escena ' + className}>
  {quieto ? React.createElement(de, {f: 170, fijo: true, ...datos}) :
    <Player component={Animada} inputProps={{escena: de, ...datos}} durationInFrames={54000} fps={30} compositionWidth={720} compositionHeight={720} autoPlay loop initiallyMuted style={{width: '100%', height: '100%'}} />}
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

// Orden de los ataques del jefe (posiciones en JEFE.ataques). El último siempre mata
const RONDAS = [0, 1, 2, 3, 0, 2, JEFE.ataques.length - 1];
const DANO = 14;
const pausa = ms => new Promise(r => setTimeout(r, ms));

function Jefe({ir, mostrar}) {
  // fase: intro → (calma → aviso → ahora → golpe) por ronda → muerto
  const [v, setV] = useState({fase: 'intro', jefe: 'calma', pinos: 'quieto', deuda: JEFE.deuda, vidaJefe: 100, vida: 100, golpes: 0, ataque: null, linea: null});
  const montado = useRef(true), fase = useRef('intro'), responder = useRef(null), usos = useRef({}), marca = useRef();
  const poner = c => { if (typeof c !== 'function' && c.fase) fase.current = c.fase; if (montado.current) setV(x => ({...x, ...(typeof c === 'function' ? c(x) : c)})); };
  useEffect(() => { montado.current = true; ambiente('jefe'); return () => { montado.current = false; ambiente('calma'); }; }, []);

  // Espera a que el jugador toque algo o a que se acabe el tiempo
  function ventana(ms) {
    const t0 = performance.now();
    let cuadro;
    const pintar = () => { if (marca.current) marca.current.style.width = Math.min(100, (performance.now() - t0) / ms * 100) + '%'; cuadro = requestAnimationFrame(pintar); };
    pintar();
    const mitad = setTimeout(() => { if (montado.current) { poner({fase: 'ahora'}); suena('ahora'); } }, ms / 2);
    return new Promise(r => {
      const fin = setTimeout(() => listo(null), ms);
      const listo = a => { clearTimeout(mitad); clearTimeout(fin); cancelAnimationFrame(cuadro); responder.current = null; r(a); };
      responder.current = listo;
    });
  }
  const chiste = accion => {
    const i = usos.current[accion] = (usos.current[accion] ?? -1) + 1, frases = JEFE.acciones[accion];
    return frases[i % frases.length];
  };

  async function pelear() {
    for (let i = 0; i < RONDAS.length; i++) {
      const [nombre, monto] = JEFE.ataques[RONDAS[i]], ultimo = i === RONDAS.length - 1;
      poner({fase: 'calma', jefe: 'calma', pinos: 'quieto', ataque: null});
      await pausa(i ? 1700 : 700);
      if (!montado.current) return;
      poner({fase: 'aviso', jefe: 'aviso', ataque: nombre});
      suena('aviso');
      const accion = await ventana(2300 - i * 110);
      if (!montado.current) return;
      const aTiempo = fase.current === 'ahora';
      const frase = accion ? chiste(accion) : JEFE.estados.nada;
      const salva = !ultimo && aTiempo && (accion === 'Rodar' || accion === 'Atacar');

      let estado = '';
      if (accion === 'Rodar') { estado = JEFE.estados[salva ? 'esquivo' : aTiempo ? '' : 'pronto']; suena('rodar'); poner({fase: 'golpe', pinos: 'rodar', linea: [frase]}); await pausa(salva ? 130 : 480); }
      if (accion === 'Atacar') { estado = JEFE.estados[salva ? 'contra' : aTiempo ? '' : 'pronto']; suena('contra'); poner({fase: 'golpe', pinos: 'atacar', vidaJefe: salva ? 70 : 90, linea: [frase], ...(salva && {jefe: 'herido'})}); await pausa(salva ? 750 : 380); }
      if (accion === 'Rezar') { suena('rezo'); poner(x => ({fase: 'golpe', pinos: 'rezar', linea: [frase], vida: Math.min(100, x.vida + 30), antes: x.vida})); fase.current = 'golpe'; await pausa(600); poner(x => ({vida: x.antes})); await pausa(350); }
      if (!montado.current) return;

      // El golpe. La deuda sube siempre: los intereses no se esquivan
      const contra = salva && accion === 'Atacar';
      poner(x => ({
        ...(!contra && {jefe: 'golpe'}), ...(!salva && {pinos: 'caido', golpes: x.golpes + 1, vida: ultimo ? 0 : x.vida - DANO}),
        fase: 'golpe', ataque: null, deuda: x.deuda + monto, vidaJefe: 100, linea: [frase, estado, nombre, monto]
      }));
      fase.current = 'golpe';
      if (!salva) { suena(ultimo ? 'morir' : 'golpe'); navigator.vibrate?.(ultimo ? 300 : 80); }
      if (ultimo) { mostrar(JEFE.letrero, 'sangre'); await pausa(900); poner({fase: 'muerto'}); return; }
      await pausa(750);
      if (!montado.current) return;
    }
  }
  const actuar = accion => responder.current?.(accion);
  const atento = v.fase === 'aviso' || v.fase === 'ahora';

  return <section className="pelea">
    <Escena de={EscenaJefe} jefe={v.jefe} pinos={v.pinos} ahora={v.fase === 'ahora'} className={v.golpes ? 'sacude' + v.golpes % 2 : ''} />
    <Titulo>{JEFE.titulo}</Titulo>
    <div className="vidas">
      <p><span>Tu deuda</span><strong>{dinero(v.deuda)}</strong></p><Barra tipo="jefe" nombre="Vida del jefe" valor={v.vidaJefe} />
      <div className="fila"><span>Tu vida</span><Barra tipo="vida" nombre="Tu vida" valor={v.vida} /></div>
    </div>
    <div className="mensaje alto" aria-live="polite">
      {v.fase === 'intro' ? <><p>{JEFE.inicio}</p><p className="pista-texto">{JEFE.instrucciones}</p></>
        : v.fase === 'muerto' ? <p>{JEFE.muerte}</p>
        : v.linea && <><p>{v.linea[0]}</p>{v.linea[2] && <p className="dano">{v.linea[1] && v.linea[1] + '. '}{v.linea[2]}: +{dinero(v.linea[3])}</p>}</>}
    </div>
    {v.fase === 'intro' && <button onClick={() => { suena('hoguera'); pelear(); }}>{JEFE.entrar}</button>}
    {v.fase === 'muerto' && <button onClick={() => { suena('hoguera'); ir(3); }}>{JEFE.boton}</button>}
    {v.fase !== 'intro' && v.fase !== 'muerto' && <>
      <div className={'tiempo ' + v.fase}>{atento && <i ref={marca} />}<span>{v.fase === 'ahora' ? JEFE.ahora : v.ataque}</span></div>
      <div className={'acciones ' + v.fase}>{Object.keys(JEFE.acciones).map(a =>
        <button key={a} aria-disabled={!atento} onPointerDown={() => actuar(a)} onClick={e => { if (e.detail === 0) actuar(a); }}>{a}</button>)}</div>
    </>}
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
