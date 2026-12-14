"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { PasswordField } from "@/components/forms/PasswordField";
import { TextField } from "@/components/forms/TextField";
import { Icon } from "@/components/Icon";
import { PASSWORD_RULES_TEXT } from "@/lib/auth/password";
import { createAccountAction, type AdminFormState } from "../actions";
import { AgeBandFieldset } from "./AgeBandFieldset";
import styles from "./admin-forms.module.css";

export function CreateAccountForm() {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(createAccountAction, {});
  // React vacía el formulario tras cada envío: la clave vuelve a montar los
  // campos con los valores que devuelve la acción.
  const key = JSON.stringify(state.values ?? {});

  return (
    <form action={action} noValidate>
      <FormError message={state.error} state={state} />

      <div key={key}>
        <TextField
          name="usuario"
          label="Nombre de usuario"
          hint="De 3 a 20 caracteres: letras sin tilde ni ñ, números o _. Distingue mayúsculas y minúsculas. Sin el nombre real."
          error={state.fieldErrors?.username}
          defaultValue={state.values?.username}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
        />

        <AgeBandFieldset
          defaultValue={state.values?.ageBand}
          defaultConsent={state.values?.consent}
          error={state.fieldErrors?.ageBand}
          consentError={state.fieldErrors?.consent}
        />
      </div>

      <PasswordField
        name="contrasena"
        label="Contraseña temporal"
        autoComplete="new-password"
        hint={`${PASSWORD_RULES_TEXT} Tendrá que cambiarla la primera vez que entre. No se guarda ni se vuelve a mostrar.`}
        error={state.fieldErrors?.password}
      />

      <div className={styles.actions}>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="plus" size={18} />
          {pending ? "Creando…" : "Crear cuenta"}
        </button>
        <Link href="/admin" className="button button-secondary button-small">
          <Icon name="close" size={18} />
          Cancelar
        </Link>
      </div>
    </form>
  );
}
