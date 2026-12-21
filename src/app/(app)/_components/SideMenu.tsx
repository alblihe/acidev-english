"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { Icon } from "@/components/Icon";
import { MENU_HIDDEN, MENU_STORAGE_KEY } from "@/components/menu";
import styles from "../layout.module.css";

/** Mismo corte que en layout.module.css: por debajo, el menú se abre encima del contenido. */
const DESKTOP = "(min-width: 66.01rem)";

function setHiddenOnDesktop(hidden: boolean) {
  if (hidden) document.documentElement.setAttribute("data-menu", MENU_HIDDEN);
  else document.documentElement.removeAttribute("data-menu");
  try {
    if (hidden) localStorage.setItem(MENU_STORAGE_KEY, MENU_HIDDEN);
    else localStorage.removeItem(MENU_STORAGE_KEY);
  } catch {
    // Sin almacenamiento, la elección dura hasta recargar.
  }
}

/**
 * Menú lateral (D-029). En escritorio se ve y se puede esconder; en tableta
 * está escondido y se abre por encima. En móvil no existe: hay barra inferior.
 * Sin menú a la vista, la barra de arriba lleva el logo (`brand`).
 */
export function SideMenu({ brand, children }: { brand: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const showRef = useRef<HTMLButtonElement>(null);
  const hideRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) hideRef.current?.focus();
  }, [open]);

  function show() {
    if (window.matchMedia(DESKTOP).matches) {
      setHiddenOnDesktop(false);
      hideRef.current?.focus();
    } else {
      setOpen(true);
    }
  }

  function hide() {
    if (window.matchMedia(DESKTOP).matches) setHiddenOnDesktop(true);
    setOpen(false);
    showRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (open && event.key === "Escape") hide();
  }

  // Al salir con el tabulador se cierra: el foco nunca queda detrás del menú.
  function onBlur(event: FocusEvent<HTMLElement>) {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }

  function onClick(event: MouseEvent) {
    if ((event.target as Element).closest("a")) setOpen(false);
  }

  return (
    <>
      <div className={styles.topbar}>
        <button
          ref={showRef}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="menu-lateral"
          onClick={show}
        >
          <Icon name="menu" />
          <span>Menú</span>
        </button>
        {brand}
      </div>
      {open && <div className={styles.backdrop} onClick={hide} />}
      <header
        id="menu-lateral"
        className={styles.sidebar}
        data-open={open || undefined}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        onClick={onClick}
      >
        <button ref={hideRef} type="button" className={styles.hideButton} aria-label="Esconder el menú" onClick={hide}>
          <Icon name="collapse" />
        </button>
        {children}
      </header>
    </>
  );
}
