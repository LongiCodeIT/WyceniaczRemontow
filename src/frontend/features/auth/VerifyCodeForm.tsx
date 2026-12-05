"use client";

import { useActionState } from "react";

import { resendCodeAction, verifyCodeAction } from "@/backend/auth/actions";
import { Alert } from "@/frontend/components/Alert";
import { Button } from "@/frontend/components/Button";
import { TextField } from "@/frontend/components/TextField";
import { LOGIN_CODE_LENGTH, type AuthFormState } from "@/shared/validation/auth";

import styles from "./auth.module.css";

const initialState: AuthFormState = {};

export function VerifyCodeForm() {
  const [verifyState, verifyFormAction, verifying] = useActionState(verifyCodeAction, initialState);
  const [resendState, resendFormAction, resending] = useActionState(resendCodeAction, initialState);

  const error = verifyState.error ?? resendState.error;

  return (
    <>
      <form action={verifyFormAction} className={styles.form} noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        {resendState.info && !error && <Alert tone="info">{resendState.info}</Alert>}
        <TextField
          label="Kod z e-maila"
          name="code"
          className={styles.codeInput}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={LOGIN_CODE_LENGTH}
          required
          autoFocus
          error={verifyState.fieldErrors?.code}
        />
        <Button type="submit" disabled={verifying}>
          {verifying ? "Sprawdzam…" : "Zaloguj"}
        </Button>
      </form>
      <form action={resendFormAction}>
        <p className={styles.hint}>
          Kod jest ważny 10 minut. Nie dotarł? Sprawdź spam albo{" "}
          <Button type="submit" variant="ghost" disabled={resending}>
            wyślij ponownie
          </Button>
        </p>
      </form>
    </>
  );
}
