import Link from "next/link";

import { AuthLayout } from "@/frontend/features/auth/AuthLayout";
import { RegisterForm } from "@/frontend/features/auth/RegisterForm";
import { routes } from "@/shared/routes";

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Załóż konto"
      subtitle="Podaj e-mail i nazwę firmy. Cennik ustawisz po zalogowaniu."
      footer={
        <>
          Masz już konto? <Link href={routes.login}>Zaloguj się</Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
