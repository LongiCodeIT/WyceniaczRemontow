"use client";

import { useActionState } from "react";

import { registerAction } from "@/backend/auth/actions";
import { Alert } from "@/frontend/components/Alert";
import { Button } from "@/frontend/components/Button";
import { TextField } from "@/frontend/components/TextField";
import type { AuthFormState } from "@/shared/validation/auth";

import styles from "./auth.module.css";

const initialState: AuthFormState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className={styles.form} noValidate>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={state.fieldErrors?.email}
      />
      <TextField
        label="Nazwa firmy"
        name="companyName"
        autoComplete="organization"
        placeholder="np. Remonty Przykładowe"
        required
        error={state.fieldErrors?.companyName}
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Wysyłam…" : "Załóż konto"}
      </Button>
      <p className={styles.hint}>Bez hasła. Konto potwierdzisz kodem z e-maila.</p>
    </form>
  );
}
