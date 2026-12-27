// Todos los chistes están aquí. Cambia el texto, guarda y se actualiza solo.
// Portada: el navegador solo permite sonido después de un toque, y este es ese toque
export const PORTADA = {
  titulo: 'Un alma te ha dejado un regalo',
  boton: 'Toca para comenzar',
  nota: 'Sube el volumen. Tus deudas se escuchan mejor así.'
};

export const HOGUERA = {
  titulo: 'Pinos, el Sin Fondos',
  texto: 'En el principio hubo saldo. Luego llegaron los tenis, y con ellos, la oscuridad.',
  boton: 'Descansar en la hoguera',
  letrero: 'Deuda encendida'
};

export const BOTIN = {
  titulo: 'Has obtenido una reliquia',
  nombre: 'Armadura de Balenciaga',
  tipo: 'Sudadera pesada, talla Pinos',
  atributos: [
    ['Defensa física', '2'],
    ['Defensa contra el frío', '0 (tiene hoyos)'],
    ['Durabilidad', '1 lavada'],
    ['Peso', '48 meses'],
    ['Requiere', 'Fe 99']
  ],
  leyenda: 'Forjada con hoyos de fábrica. Quien la porta entregó un riñón. El otro ya lo debía por los tenis.',
  boton: 'Reclamar',
  botonRendido: 'Está bien, tócame',
  inicio: 'Solo toca el botón. No es un jefe.',
  // El último es cuando el botón se rinde
  burlas: [
    'Rodó. Ni él ni tu tarjeta pasan.',
    'Sin aguante. Igualito que cuando llega la cuenta.',
    'El botón vio tus tenis y huyó a otro mundo.',
    'Ni tus almas desaparecen tan rápido. Ni tu quincena.',
    'Más lento que tú pagando esa chamarra a 48 meses.',
    'El botón soltó el escudo. Le diste lástima.'
  ]
};

export const JEFE = {
  titulo: 'Banco, Señor de los Intereses',
  deuda: 4999,
  inicio: 'Atraviesas la niebla. Él ya tenía tu número.',
  instrucciones: 'Cuando levante la tarjeta, espera el “¡Ahora!” y toca Atacar o Rodar. Rezar cura. Dicen.',
  entrar: 'Pelear',
  ahora: '¡Ahora!',
  estados: { esquivo: 'Esquivaste', contra: 'Contraataque', pronto: 'Muy pronto', nada: 'Te quedaste mirando.' },
  acciones: {
    Atacar: ['Hiciste el pago mínimo. Daño: $3.', 'Atacaste con la de débito. Rebotó.', 'Golpe crítico: pagaste a tiempo. Nadie te creyó.'],
    Rodar: ['Rodaste. Los intereses también.', 'Rodaste con sobrepeso: son los tenis.', 'Esquivaste la llamada. Dejó buzón.'],
    Rezar: ['Rezaste. El banco te dejó en visto.', 'Pediste un milagro. Te ofrecieron otra tarjeta.', 'Los dioses revisaron tu historial y se rieron.']
  },
  // [nombre, deuda que suma]. El último no se puede esquivar: con él, mueres
  ataques: [
    ['Comisión por Existir', 480],
    ['Anualidad Sorpresa', 1250],
    ['Llamada de las 7 a. m.', 666],
    ['Cargo No Reconocido', 2399],
    ['Embargo de Chamarra', 9999]
  ],
  letrero: 'Has quebrado',
  muerte: 'Perdiste todas tus almas. De todos modos ya las debías.',
  boton: 'Revivir a meses sin intereses'
};

export const MIMICOS = {
  titulo: 'Sala de los mímicos',
  texto: 'Marca todas las prendas que sean Balenciaga originales. Las falsas muerden.',
  inicio: 'Un mensaje en el suelo dice: “Intenta: humildad”.',
  boton: 'Abrir el cofre',
  prendas: [
    ['🗑️', 'Manto de basura', '$1,790'], ['🧦', 'Calcetín viudo', '$640'], ['🥔', 'Cota de costal', '$2,300'],
    ['🧻', 'Venda triple hoja', '$410'], ['📦', 'Peto de cartón', '$3,150'], ['🩹', 'Top minimalista', '$890'],
    ['🪣', 'Yelmo hondo', '$1,200'], ['🛍️', 'Bolsa del súper', '$2,145'], ['🩴', 'Chancla maldita', '$975']
  ],
  fallo1: 'Era un mímico. Te mordió, y aun así dijo que tu ropa sabe a imitación.',
  fallo2: 'Otro mímico. Pista: aquí hay tantas originales como en tu clóset.',
  lastima: 'Tres mordidas. El cofre se abre por lástima.',
  acierto: 'Correcto: ninguna es original. Igual que las tuyas.'
};

export const FINAL = {
  letrero: 'Víctima de la moda',
  titulo: 'Tu botín es… lo que tienes en la mano.',
  texto: 'Sí, eso. Costó un dólar, y es lo único de tu inventario que ya está pagado.',
  despedida: 'Feliz Navidad, Pinos. Que la llama te alumbre, porque la luz también la debes.',
  descargar: 'Descargar para empeñarlo después (PDF)',
  otra: 'Partida Nueva+: humillarme más fuerte',
  aviso: 'Broma entre amigos. Balenciaga y los creadores de Dark Souls no tienen nada que ver, y seguro lo agradecen.'
};

export const DIPLOMA = {
  encabezado: 'Por decreto de la última llama, se nombra a',
  nombre: 'Pinos',
  titulo: ['el Sin Fondos', 'Embajador Oficial de Balenciaga (versión $1)'],
  motivo: 'Por vestir como señor feudal y pagar como campesino.',
  validez: 'Válido hasta que termines de pagar los tenis. O sea, para siempre.',
  firmas: ['Tus amigos, testigos del daño', 'El Banco, todavía riéndose'],
  fecha: 'Navidad 2026'
};
