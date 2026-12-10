"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Icon } from "@/components/Icon";
import styles from "../layout.module.css";
import type { Item } from "./nav-items";

/** Enlaces sin marcar la sección actual: se ven mientras se conoce la ruta. */
export function NavItems({ items, short = false, pathname }: { items: Item[]; short?: boolean; pathname?: string }) {
  return items.map(({ href, label, shortLabel, icon }) => {
    const current = href === "/" ? pathname === "/" : pathname === href || pathname?.startsWith(`${href}/`);
    return (
      <Link key={href} href={href} className={styles.navLink} aria-current={current ? "page" : undefined}>
        <Icon name={icon} />
        <span>{short ? (shortLabel ?? label) : label}</span>
      </Link>
    );
  });
}

export function CurrentNavItems(props: { items: Item[]; short?: boolean }) {
  return <NavItems {...props} pathname={usePathname()} />;
}
