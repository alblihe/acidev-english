import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Space_Grotesk } from "next/font/google";

import { menuInitScript } from "@/components/menu";
import { DEFAULT_THEME, themeInitScript } from "@/components/theme/theme";
import "./globals.css";

// Tipografía muy legible con licencia OFL. next/font la descarga al compilar
// y la sirve desde la propia app: el navegador no contacta con Google.
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  display: "swap",
});

// Títulos, como en el prototipo. También OFL y servida desde la app.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Acidev English",
    template: "%s · Acidev English",
  },
  description: "Aprende inglés a tu ritmo.",
};

export const viewport: Viewport = {
  themeColor: "#07101f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: el script cambia data-theme y data-menu antes de
    // que React hidrate (ver components/theme/theme.ts y components/menu.ts).
    <html
      lang="es"
      className={`${atkinson.variable} ${spaceGrotesk.variable}`}
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + ";" + menuInitScript }} />
      </head>
      {/* Algunas extensiones del navegador añaden atributos a <body>. */}
      <body suppressHydrationWarning>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
