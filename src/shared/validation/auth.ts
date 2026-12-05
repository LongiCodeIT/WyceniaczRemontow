import { z } from "zod";

export const LOGIN_CODE_LENGTH = 6;

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Podaj poprawny adres e-mail." }));

export const loginSchema = z.object({
  email: emailField,
});

export const registerSchema = z.object({
  email: emailField,
  companyName: z
    .string()
    .trim()
    .min(2, { error: "Nazwa firmy musi mieć co najmniej 2 znaki." })
    .max(120, { error: "Nazwa firmy może mieć najwyżej 120 znaków." }),
});

export const verifyCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{${LOGIN_CODE_LENGTH}}$`), {
      error: `Kod ma ${LOGIN_CODE_LENGTH} cyfr.`,
    }),
});

// State returned by auth server actions to the forms (useActionState).
export type AuthFormState = {
  error?: string;
  fieldErrors?: Partial<Record<"email" | "companyName" | "code", string>>;
  info?: string;
};
