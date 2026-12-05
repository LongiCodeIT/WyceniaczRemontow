"use client";

import { useActionState } from "react";

import { loginAction } from "@/backend/auth/actions";
import { Alert } from "@/frontend/components/Alert";
import { Button } from "@/frontend/components/Button";
import { TextField } from "@/frontend/components/TextField";
import type { AuthFormState } from "@/shared/validation/auth";

import styles from "./auth.module.css";

const initialState: AuthFormState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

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
      <Button type="submit" disabled={pending}>
        {pending ? "Wysyłam…" : "Wyślij kod logowania"}
      </Button>
      <p className={styles.hint}>Bez hasła. Wyślemy 6-cyfrowy kod na Twój e-mail.</p>
    </form>
  );
}
