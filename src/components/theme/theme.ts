export const THEME_STORAGE_KEY = "acidev-english-tema";

export type ThemePreference = "light" | "dark" | "system";

/**
 * Se ejecuta en <head> antes de pintar la página: aplica el tema guardado y
 * evita el parpadeo. Sin preferencia guardada se sigue al sistema.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
