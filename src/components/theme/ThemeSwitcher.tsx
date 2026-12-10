"use client";

import { useId, useLayoutEffect, useSyncExternalStore } from "react";

import { DEFAULT_THEME, THEME_STORAGE_KEY, type ThemePreference } from "./theme";
import styles from "./ThemeSwitcher.module.css";

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
  { value: "system", label: "Sistema" },
];

const CHANGE_EVENT = "acidev-tema-cambiado";

function readPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" || value === "system" ? value : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function applyPreference(value: ThemePreference) {
  const root = document.documentElement;
  if (value === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", value);
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * En desarrollo, React puede quitar el atributo que puso el script inicial.
 * Esto lo repone en las páginas que no muestran el selector.
 */
export function ThemeSync() {
  useLayoutEffect(() => {
    applyPreference(readPreference());
  }, []);
  return null;
}

/** Selector de tema: claro, oscuro o el del sistema. */
export function ThemeSwitcher() {
  const id = useId();
  // En el servidor no se conoce la preferencia: se pinta el tema de partida y, al
  // hidratar, React usa el valor real guardado en el navegador.
  const preference = useSyncExternalStore(subscribe, readPreference, () => DEFAULT_THEME);

  function choose(value: ThemePreference) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value);
    } catch {
      // Sin localStorage el cambio dura solo hasta recargar la página.
    }
    applyPreference(value);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <fieldset className={styles.switcher}>
      <ThemeSync />
      <legend className={styles.legend}>Tema</legend>
      <div className={styles.options}>
        {OPTIONS.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={`tema-${id}`}
              value={option.value}
              checked={preference === option.value}
              onChange={() => choose(option.value)}
              className={styles.radio}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
