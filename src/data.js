// Precios y textos del catálogo Chapuzón (edición 2026). Ficticios, en pesos mexicanos.
export const TAMANOS = [
  { id: 'chico', nombre: 'chico', peso: 'hasta 10 kg', escala: 0.72 },
  { id: 'mediano', nombre: 'mediano', peso: '10 a 25 kg', escala: 0.84 },
  { id: 'grande', nombre: 'grande', peso: '25 a 40 kg', escala: 0.94 },
  { id: 'gigante', nombre: 'gigante', peso: 'más de 40 kg', escala: 1.04 },
]
export const BANOS = [
  { id: 'basico', nombre: 'chapuzón básico', nota: 'Baño, secado y cepillado.', precios: [220, 290, 380, 490], perro: 'antena', quien: 'Antena' },
  { id: 'corte', nombre: 'baño y corte', nota: 'Lo básico más corte de pelo y uñas.', precios: [380, 470, 590, 740], perro: 'espuma', quien: 'Espuma' },
  { id: 'sensible', nombre: 'piel sensible', nota: 'Con shampoo Pelón, sin perfume.', precios: [290, 370, 470, 590], perro: 'pelon', quien: 'Pelón' },
  { id: 'pelusa', nombre: 'adiós, pelusa', nota: 'Baño con deslanado profundo.', precios: [320, 420, 560, 720], perro: 'remojo', quien: 'Remojo' },
]
export const EXTRAS = [
  { id: 'unas', nombre: 'corte de uñas', precio: 80, nota: 'Con lima para que no rasguñe el sillón.' },
  { id: 'cojinetes', nombre: 'cojinetes suaves', precio: 120, nota: 'Bálsamo hidratante en las cuatro patas.' },
  { id: 'manto', nombre: 'manto hidratado', precio: 160, nota: 'Mascarilla de avena, 15 minutos.' },
  { id: 'secado', nombre: 'secado silencioso', precio: 90, nota: 'Aire tibio de baja velocidad.' },
  { id: 'mono', nombre: 'moño o paliacate', precio: 45, nota: 'Para salir a presumir.' },
  { id: 'domicilio', nombre: 'recolección a domicilio', precio: 130, nota: 'Ida y vuelta, hasta 5 km.' },
]
export const CLUB = { separado: [880, 1160, 1520, 1960], club: [748, 986, 1292, 1666] }
export const VET = [
  { nombre: 'consulta general', precio: '$350', nota: 'Revisión completa y plan por escrito.', icono: 0 },
  { nombre: 'consulta de seguimiento', precio: '$200', nota: 'Dentro de los 15 días siguientes.', icono: 1 },
  { nombre: 'consulta de urgencia', precio: '$650', nota: 'Atención sin cita, en horario de tienda.', icono: 2 },
  { nombre: 'vacuna antirrábica', precio: '$220', nota: 'Incluye registro en el carnet.', icono: 3 },
  { nombre: 'vacuna múltiple', precio: '$380', nota: 'La aplicación se decide en consulta.', icono: 4 },
  { nombre: 'microchip', precio: '$450', nota: 'Colocación y alta en el registro.', icono: 5 },
  { nombre: 'desparasitación', precio: 'desde $150', nota: 'Según peso y especie.' },
  { nombre: 'limpieza dental', precio: 'desde $1,400', nota: 'Requiere valoración previa.' },
  { nombre: 'esterilización', precio: 'desde $1,600', nota: 'Requiere valoración previa.' },
]
export const CATEGORIAS = [
  { id: 'higiene', nombre: 'higiene en casa' }, { id: 'comida', nombre: 'comida y premios' },
  { id: 'paseo', nombre: 'de paseo' }, { id: 'jugar', nombre: 'jugar y dormir' }, { id: 'gatos', nombre: 'gatos y pequeños' },
]
// Mismo orden que las tarjetas del catálogo (páginas 6 a 10)
const P = [
  ['shampoo Espuma', 189, 'Uso diario, 500 ml'], ['shampoo Pelón', 229, 'Piel sensible, 500 ml'], ['jabón de avena', 95, 'Barra de 120 g'],
  ['toalla absorbente', 249, '90 × 60 cm, un color'], ['cepillo quitanudos', 179, 'Puntas redondeadas'], ['cortaúñas', 149, 'Acero con mango suave'],
  ['croqueta adulto', 389, 'Bolsa de 3 kg'], ['croqueta cachorro', 419, 'Bolsa de 3 kg'], ['galletas de res', 129, 'Bolsa de 250 g'],
  ['paté de pollo', 59, 'Lata de 370 g'], ['plato hondo', 219, 'Base antiderrapante'], ['bote croquetero', 349, 'Cierre hermético, 5 litros'],
  ['collar Huesitos', 169, 'Ajustable, tres tallas'], ['placa de identidad', 119, 'Grabado incluido'], ['correa Lengua', 199, '1.5 m, costura reflejante'],
  ['arnés acolchado', 329, 'Tallas S, M y L'], ['impermeable Patito', 359, 'Tallas S, M y L'], ['bolsa “ni loca”', 249, 'Algodón, para humanos'],
  ['patito de hule', 79, 'Flota y hace cuac'], ['pelota botadora', 69, '6.5 cm, caucho'], ['hueso mordedera', 109, 'Nailon sabor tocino'],
  ['cama Tina', 699, '60 × 45 cm, lavable'], ['cuerda de jalón', 89, 'Algodón, 35 cm'], ['disco volador', 99, 'Suave con los dientes'],
  ['rascador doble', 549, 'Yute natural, 70 cm'], ['ratón de tela', 69, 'Relleno de hierba gatera'], ['arena sin olor', 139, 'Aglutinante, 5 kg'],
  ['varita con plumas', 85, '45 cm, repuesto incluido'], ['rueda silenciosa', 239, 'Para hámster, 21 cm'], ['mezcla de semillas', 99, 'Bolsa de 500 g'],
]
export const PRODUCTOS = P.map(([nombre, precio, nota], i) => ({ i, nombre, precio, nota, cat: CATEGORIAS[Math.floor(i / 6)].id }))
export const pesos = n => '$' + n.toLocaleString('en-US')
