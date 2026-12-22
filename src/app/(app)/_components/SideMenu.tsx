"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { Icon } from "@/components/Icon";
import { MENU_HIDDEN, MENU_STORAGE_KEY } from "@/components/menu";
import styles from "../layout.module.css";

/** Mismos cortes que en layout.module.css: por debajo, el menú se abre encima del contenido. */
const DESKTOP = "(min-width: 66.01rem)";
/** En el móvil baja desde la barra de arriba, a todo el ancho. */
const MOBILE = "(max-width: 45rem)";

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

function isMenuHidden() {
  return document.documentElement.getAttribute("data-menu") === MENU_HIDDEN;
}

function watchMenu(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-menu"] });
  return () => observer.disconnect();
}

/**
 * Menú lateral (D-029 y D-060). En escritorio hay una barra arriba con el logo
 * y el botón para esconder o mostrar el menú, que queda debajo, a la izquierda; en
 * tableta está escondido y se abre por encima, por la derecha; en el móvil,
 * baja desde la barra de arriba y el botón pasa a ser «Cerrar menú».
 * Sin menú a la vista, la barra de arriba lleva el logo (`brand`) a la
 * izquierda y el botón «Menú» a la derecha.
 */
export function SideMenu({ brand, children }: { brand: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // Escritorio: si el menú está escondido. Lo pone el guion de menu.ts antes de pintar.
  const hidden = useSyncExternalStore(watchMenu, isMenuHidden, () => false);
  const showRef = useRef<HTMLButtonElement>(null);
  const hideRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  // Abierto por encima, la página de detrás no se mueve: así solo hay un scroll, el del menú.
  useEffect(() => {
    if (!open) return;
    // En el móvil el botón de esconder no se ve: el foco se queda en «Cerrar menú».
    if (hideRef.current?.offsetParent) hideRef.current.focus();
    const root = document.documentElement;
    // En el móvil el menú cuelga de la barra de arriba: se sube a ella y, al cerrar, se vuelve donde estaba.
    const scrolled = window.matchMedia(MOBILE).matches ? window.scrollY : null;
    if (scrolled) window.scrollTo(0, 0);
    root.style.overflow = "hidden";
    // Si la ventana pasa a escritorio, el menú ya está a la vista: se cierra el panel.
    const desktop = window.matchMedia(DESKTOP);
    const close = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", close);
    return () => {
      root.style.overflow = "";
      if (scrolled) window.scrollTo(0, scrolled);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  function show() {
    setOpen(true);
  }

  function hide() {
    setOpen(false);
    showRef.current?.focus();
  }

  // Escritorio: el foco se queda en el mismo botón, que cambia de nombre.
  function toggleDesktop() {
    setHiddenOnDesktop(!hidden);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (open && event.key === "Escape") hide();
  }

  // Al salir con el tabulador se cierra: el foco nunca queda detrás del menú. Volver a «Cerrar menú» no cuenta.
  function onBlur(event: FocusEvent<HTMLElement>) {
    const next = event.relatedTarget;
    if (next && next !== showRef.current && !panelRef.current?.contains(next)) setOpen(false);
  }

  function onClick(event: MouseEvent) {
    if ((event.target as Element).closest("a")) setOpen(false);
  }

  return (
    <>
      <div className={styles.topbar}>
        {brand}
        <button
          type="button"
          className={styles.desktopToggle}
          aria-label={hidden ? "Mostrar el menú" : "Esconder el menú"}
          aria-expanded={!hidden}
          aria-controls="menu-lateral"
          onClick={toggleDesktop}
        >
          <Icon name={hidden ? "menu" : "collapse"} />
        </button>
        <button
          ref={showRef}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="menu-lateral"
          data-open={open || undefined}
          onClick={open ? hide : show}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
        >
          <Icon name={open ? "close" : "menu"} />
          <span>{open ? "Cerrar menú" : "Menú"}</span>
        </button>
      </div>
      {open && <div className={styles.backdrop} onClick={hide} />}
      <header
        ref={panelRef}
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
