import { Icon } from "@/components/Icon";
import { logout } from "@/lib/auth/actions";
import styles from "../layout.module.css";

/** En la barra lateral; en móvil no hay barra y va al final de Ajustes. */
export function LogoutForm({ onlyMobile = false }: { onlyMobile?: boolean }) {
  return (
    <form action={logout} className={onlyMobile ? styles.onlyMobile : undefined}>
      <button type="submit" className={onlyMobile ? "button button-secondary" : styles.navLink}>
        <Icon name="logout" />
        <span>Cerrar sesión</span>
      </button>
    </form>
  );
}
