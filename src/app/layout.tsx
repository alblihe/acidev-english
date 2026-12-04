import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "./globals.css";

// Tipografía muy legible con licencia OFL. next/font la descarga al compilar
// y la sirve desde la propia app: el navegador no contacta con Google.
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Acidev English",
  description: "Aprende inglés a tu ritmo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={atkinson.variable}>
      <body>{children}</body>
    </html>
  );
}
