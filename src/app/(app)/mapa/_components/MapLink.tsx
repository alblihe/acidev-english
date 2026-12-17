import Link from "next/link";

import { Icon } from "@/components/Icon";

/** Vuelve al mapa al terminar una de sus paradas. */
export function MapLink() {
  return (
    <Link href="/mapa" className="button button-secondary">
      <Icon name="map" size={18} />
      Volver al mapa
    </Link>
  );
}
