import Link from "next/link";

import { AuthLayout } from "@/frontend/features/auth/AuthLayout";
import { LoginForm } from "@/frontend/features/auth/LoginForm";
import { routes } from "@/shared/routes";

export default function LoginPage() {
  return (
    <AuthLayout
      title="Wyceniacz"
      subtitle="Wycena w 5 minut, prosto z telefonu."
      footer={
        <>
          Nie masz konta? <Link href={routes.register}>Załóż konto</Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}
