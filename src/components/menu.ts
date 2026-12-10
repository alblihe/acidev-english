/** Menú lateral escondido en escritorio. Se guarda en cada dispositivo (D-029). */
export const MENU_STORAGE_KEY = "acidev-english-menu";
export const MENU_HIDDEN = "oculto";

/** Antes de pintar la página, para que el menú no aparezca y desaparezca. */
export const menuInitScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  MENU_STORAGE_KEY,
)})===${JSON.stringify(MENU_HIDDEN)})document.documentElement.setAttribute("data-menu",${JSON.stringify(MENU_HIDDEN)})}catch(e){}})()`;
