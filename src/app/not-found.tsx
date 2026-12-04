import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <main id="contenido" style={{ maxWidth: "32rem", margin: "0 auto", padding: "3rem 1.25rem", textAlign: "center" }}>
      <Image src="/mascota/lemon.png" alt="" width={120} height={118} style={{ margin: "0 auto 1rem" }} />
      <span className="pixel-badge" data-tone="orange">
        Error 404
      </span>
      <h1 style={{ marginTop: "1rem" }}>No encontramos esta página</h1>
      <p>Puede que el enlace esté mal o que lo que buscas ya no exista.</p>
      <Link href="/" className="button button-primary">
        Volver al inicio
      </Link>
    </main>
  );
}
