"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";

import { FormError } from "@/components/forms/FormError";
import { startJokeRoundAction } from "../../juegos/actions";
import { startPackAction, type PracticeState } from "../../practicar/actions";

type Props = {
  slug: string;
  open: { href: string } | { round: "nivel" | "broma" };
  className?: string;
  label?: string;
  children: ReactNode;
};

/** Abre una parada del mapa: con un enlace si tiene página, o con un botón si es una ronda de retos. */
export function StopLink({ open, className, label, children, slug }: Props) {
  if ("href" in open)
    return (
      <Link href={open.href} className={className} aria-label={label}>
        {children}
      </Link>
    );
  return (
    <RoundButton slug={slug} round={open.round} className={className} label={label}>
      {children}
    </RoundButton>
  );
}

function RoundButton({ slug, round, className, label, children }: Omit<Props, "open"> & { round: "nivel" | "broma" }) {
  const start = round === "nivel" ? startPackAction : startJokeRoundAction;
  const [state, action, pending] = useActionState<PracticeState, FormData>(start.bind(null, slug), {});
  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <button type="submit" className={className} aria-label={label} disabled={pending}>
        {children}
      </button>
    </form>
  );
}
