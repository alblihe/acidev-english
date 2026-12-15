import Image from "next/image";

import { Icon } from "@/components/Icon";
import { isAvatar } from "@/lib/avatars";
import styles from "./Avatar.module.css";

/** Avatar elegido, o el icono de persona si no hay ninguno. Decorativo: el nombre de usuario va al lado. */
export function Avatar({ id, size = 40 }: { id: number | null; size?: number }) {
  return (
    <span className={styles.avatar} style={{ width: size, height: size }}>
      {id && isAvatar(id) ? (
        <Image src={`/avatares/${id}.svg`} alt="" width={size} height={size} />
      ) : (
        <Icon name="user" size={Math.round(size * 0.55)} />
      )}
    </span>
  );
}
