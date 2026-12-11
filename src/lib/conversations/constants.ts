/** Valores compartidos entre el servidor y la pantalla de conversación. */

/** Cada cuántos mensajes del alumno se vuelve a ofrecer el repaso. */
export const REVIEW_EVERY = 10;
/** «Más tarde»: cuántos mensajes más hasta volver a ofrecerlo. */
export const REVIEW_POSTPONE = 5;
export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_TOPIC_LENGTH = 120;

/** Ideas para empezar. Textos propios, sin contenido protegido. */
export const TOPIC_IDEAS = [
  "Presentarme",
  "Mi día en el colegio",
  "Mi comida favorita",
  "Mis aficiones",
  "Animales y mascotas",
  "De viaje: en el hotel",
];

/** Micrófono (D-031): duración máxima de cada grabación, en segundos. */
export const MAX_RECORDING_SECONDS = 60;
