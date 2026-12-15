import type { MetadataRoute } from "next";

/** Nombre e icono al guardar la app en la pantalla de inicio de Android. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Acidev English",
    short_name: "Acidev English",
    lang: "es",
    start_url: "/",
    display: "browser",
    background_color: "#07101f",
    theme_color: "#07101f",
    icons: [192, 512].map((size) => ({ src: `/iconos/lemon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  };
}
