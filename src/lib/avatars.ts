/**
 * Avatares (D-039). El número es lo único que se guarda en el perfil: no se
 * reutiliza ni se cambia. Los dibujos están en public/avatares/<número>.svg y
 * salen de scripts/dibujos/avatares.mjs, en este mismo orden.
 *
 * `look` describe el dibujo a quien usa un lector de pantalla. No se muestra
 * ni se guarda, y no dice nada de quien lo elige.
 */
const LIST: [name: string, look: string][] = [
  ["Lemon", "un limón con gafas"],
  ["Dorothy", "niña con coletas"],
  ["Thorin", "hombre con barba"],
  ["Minerva", "mujer mayor con moño y gafas"],
  ["Pippin", "chico en silla de ruedas"],
  ["Zuri", "chica con el pelo afro"],
  ["Pixel", "un gato gris"],
  ["Arthur", "niño rubio con audífono"],
  ["Amira", "mujer con pañuelo verde"],
  ["Geppetto", "hombre mayor con bigote"],
  ["Ariel", "chica pelirroja con pecas"],
  ["Malik", "chico con rastas"],
  ["Beep", "un robot"],
  ["Nala", "niña con trenzas y un parche en el ojo"],
  ["Arwen", "mujer con rizos y vitíligo"],
  ["Kenji", "chico con gafas rojas"],
  ["Ajax", "deportista con una pierna ortopédica"],
  ["Toby", "un perro"],
  ["Sky", "persona con el pelo azul"],
  ["Arjun", "niño con turbante naranja"],
  ["Wendy", "mujer con un pañuelo rosa en la cabeza"],
  ["Watson", "hombre con gafas oscuras y bastón blanco"],
  ["Robin", "un zorro"],
  ["Alice", "chica con implante coclear"],
  ["Ruby", "mujer mayor con el pelo gris rizado"],
  ["Finn", "chico con gorro de lana"],
  ["Éowyn", "mujer en silla de ruedas"],
  ["Charlie", "niño sin pelo"],
  ["Archie", "un búho"],
  ["Mulan", "mujer con media melena"],
  ["Lucy", "niña rubia con gafas"],
  ["Peter", "niño con el pelo castaño"],
  ["Stardash", "superheroína con capa roja"],
  ["Super Mint", "superhéroe con capa morada"],
  ["Bao", "un oso panda"],
  ["Louie", "un mono"],
  ["Dark Father", "villano del espacio con casco oscuro"],
  ["Luke Star", "piloto espacial rubio"],
  ["Princesa Star", "princesa del espacio con una estrella en la frente"],
  ["Monstruo Peludo", "un monstruo con mucho pelo y dos colmillos"],
  ["Arturito", "un robot pequeño con ruedas"],
  ["Robot Dorado", "un robot dorado con pajarita"],
];

export const AVATARS = LIST.map(([name, look], index) => ({ id: index + 1, name, look }));

export function isAvatar(id: number) {
  return AVATARS.some((avatar) => avatar.id === id);
}
