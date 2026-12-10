export const THEME_STORAGE_KEY = "acidev-english-tema";

export type ThemePreference = "light" | "dark" | "system";

/** El azul marino del prototipo (D-024). El servidor ya lo pone en <html>. */
export const DEFAULT_THEME = "dark";

/**
 * Se ejecuta en <head> antes de pintar la página: aplica el tema guardado y
 * evita el parpadeo. Sin atributo data-theme se sigue al sistema.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)}),r=document.documentElement;if(t==="light")r.setAttribute("data-theme",t);else if(t==="system")r.removeAttribute("data-theme")}catch(e){}})()`;
