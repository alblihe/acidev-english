"use client";

import { useEffect } from "react";

/**
 * Baja hasta el grupo del enlace (/practicar#slug) y lo marca. Next lo intenta
 * mientras la lista aún se está cargando y no lo repite, así que se hace aquí.
 */
export function GoToPack() {
  useEffect(() => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.setAttribute("data-llegada", "");
    return () => target.removeAttribute("data-llegada");
  }, []);
  return null;
}
