"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import type { AgeBand } from "@/lib/accounts";
import type { ConsentPurpose } from "@/lib/consent";
import { giveConsentsAction, withdrawConsentsAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import { ConsentFields } from "./ConsentFields";
import styles from "./admin-forms.module.css";

/** Da los permisos que faltan, con su texto completo: hay que leerlo antes de aceptarlo. */
export function GiveConsentForm({ id, ageBand, purposes }: { id: string; ageBand: AgeBand; purposes: ConsentPurpose[] }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    giveConsentsAction.bind(null, id),
    {},
  );

  return (
    <form action={action} noValidate>
      <FormError message={state.error} state={state} />
      <ConsentFields
        key={JSON.stringify(state.values ?? {})}
        ageBand={ageBand}
        purposes={purposes}
        values={state.values?.consent}
        error={state.fieldErrors?.consent}
      />
      <div className={styles.actions}>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="check" size={18} />
          {pending ? "Guardando…" : "Guardar permisos"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}

export type ConsentTextBlock = { label: string; body: string };

export type PermissionRow = {
  purpose: ConsentPurpose;
  title: string;
  status: string;
  given: boolean;
  /** Texto aceptado y, si ha cambiado, el actual; o el actual si no se ha dado. */
  texts: ConsentTextBlock[];
  note?: string;
};

/** Botón «Ver texto» que despliega una cláusula debajo de su fila. */
function TextToggle({ id, open, onToggle, label }: { id: string; open: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      className={`button button-secondary button-small ${styles.textToggle}`}
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      onClick={onToggle}
    >
      <Icon name="doc" size={18} />
      {open ? "Ocultar texto" : "Ver texto"}
      <span className="visually-hidden"> {label}</span>
    </button>
  );
}

function TextBlocks({ id, blocks, note }: { id: string; blocks: ConsentTextBlock[]; note?: string }) {
  return (
    <div id={id} className={styles.clause}>
      {note && <p className={styles.permissionStatus}>{note}</p>}
      {blocks.map((block) => (
        <div key={block.label}>
          <p className={styles.clauseLabel}>{block.label}</p>
          <blockquote>{block.body}</blockquote>
        </div>
      ))}
    </div>
  );
}

/**
 * Lista de permisos con casillas para retirar varios a la vez.
 * Sin el permiso 1 la cuenta no funciona: marcarlo marca todos y pide confirmación.
 */
export function WithdrawConsentsForm({
  id,
  username,
  rows,
  common,
}: {
  id: string;
  username: string;
  rows: PermissionRow[];
  /** Derechos y declaración del tutor, comunes a todos los permisos. */
  common: ConsentTextBlock[];
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    withdrawConsentsAction.bind(null, id),
    {},
  );
  const [selected, setSelected] = useState<ConsentPurpose[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [shown, setShown] = useState<string[]>([]);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const given = rows.filter((row) => row.given).map((row) => row.purpose);
  const accountSelected = selected.includes("cuenta");
  // Con el permiso 1 marcado se retiran todos, aunque alguno esté desmarcado.
  const toWithdraw = accountSelected ? given : selected;
  const allSelected = given.length > 0 && toWithdraw.length === given.length;

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = toWithdraw.length > 0 && !allSelected;
  }, [toWithdraw.length, allSelected]);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  function toggle(purpose: ConsentPurpose, checked: boolean) {
    setConfirming(false);
    setSelected((current) => (checked ? [...current, purpose] : current.filter((item) => item !== purpose)));
  }

  function toggleText(key: string) {
    setShown((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));
  }

  function toggleAll(checked: boolean) {
    setConfirming(false);
    setSelected(checked ? given : []);
  }

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      {toWithdraw.map((purpose) => (
        <input key={purpose} type="hidden" name="permiso" value={purpose} />
      ))}

      {given.length > 1 && (
        <label className={`${styles.checkbox} ${styles.selectAll}`}>
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allSelected}
            onChange={(event) => toggleAll(event.target.checked)}
          />
          Seleccionar todos
        </label>
      )}

      <ul className={`${styles.permissionList} ${given.length > 1 ? styles.spaced : ""}`}>
        {rows.map((row) => {
          const inputId = `retirar-${row.purpose}`;
          const implied = accountSelected && row.purpose !== "cuenta";
          return (
            <li key={row.purpose} className={styles.permissionRow}>
              {row.given ? (
                <input
                  id={inputId}
                  type="checkbox"
                  checked={toWithdraw.includes(row.purpose)}
                  disabled={implied}
                  aria-describedby={`${inputId}-estado`}
                  onChange={(event) => toggle(row.purpose, event.target.checked)}
                />
              ) : (
                <span />
              )}
              {row.given ? (
                <label htmlFor={inputId}>
                  <span className="visually-hidden">Seleccionar </span>
                  {row.title}
                </label>
              ) : (
                <span className={styles.permissionTitle}>{row.title}</span>
              )}
              <span id={`${inputId}-estado`} className={styles.permissionStatus}>
                {row.status}
              </span>
              <TextToggle
                id={`texto-${row.purpose}`}
                open={shown.includes(row.purpose)}
                onToggle={() => toggleText(row.purpose)}
                label={`del permiso ${row.title}`}
              />
              {shown.includes(row.purpose) && (
                <TextBlocks id={`texto-${row.purpose}`} blocks={row.texts} note={row.note} />
              )}
            </li>
          );
        })}
        <li className={styles.permissionRow}>
          <span />
          <span className={styles.permissionTitle}>Derechos y declaración del tutor</span>
          <span />
          <TextToggle
            id="texto-comun"
            open={shown.includes("comun")}
            onToggle={() => toggleText("comun")}
            label="de los derechos y la declaración del tutor"
          />
          {shown.includes("comun") && <TextBlocks id="texto-comun" blocks={common} />}
        </li>
      </ul>

      {accountSelected && given.length > 1 && (
        <p className={styles.spaced}>Sin el permiso 1 no puede usar la app, así que se retiran todos.</p>
      )}

      {confirming ? (
        <div className={`alert alert-error ${styles.confirm}`} role="group" aria-label="Confirmar retirada">
          <p>
            Sin el permiso 1, {username} no puede usar la app: la cuenta se desactivará. Sus datos se conservan hasta
            que la borres.
          </p>
          <div className={styles.actions}>
            <button ref={confirmRef} type="submit" className="button button-primary button-small" disabled={pending}>
              <Icon name="check" size={18} />
              {pending ? "Retirando…" : "Sí, retirar y desactivar"}
            </button>
            <button type="button" className="button button-secondary button-small" onClick={() => setConfirming(false)}>
              <Icon name="close" size={18} />
              No, cancelar
            </button>
          </div>
        </div>
      ) : (
        given.length > 0 && (
          <div className={styles.selectionBar}>
            <span className={styles.permissionStatus} aria-live="polite">
              {toWithdraw.length === 0
                ? "Marca los permisos que quieras retirar."
                : toWithdraw.length === 1
                  ? "1 permiso marcado."
                  : `${toWithdraw.length} permisos marcados.`}
            </span>
            {accountSelected ? (
              <button
                type="button"
                className="button button-secondary button-small button-danger"
                onClick={() => setConfirming(true)}
              >
                <Icon name="close" size={18} />
                Retirar seleccionados ({toWithdraw.length})
              </button>
            ) : (
              <button
                type="submit"
                className="button button-secondary button-small button-danger"
                disabled={pending || toWithdraw.length === 0}
              >
                <Icon name="close" size={18} />
                {pending ? "Retirando…" : `Retirar seleccionados (${toWithdraw.length})`}
              </button>
            )}
          </div>
        )
      )}
    </form>
  );
}
