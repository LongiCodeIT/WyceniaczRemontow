import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getPendingLoginEmail } from "@/backend/auth/pending-login";
import { AuthLayout } from "@/frontend/features/auth/AuthLayout";
import { VerifyCodeForm } from "@/frontend/features/auth/VerifyCodeForm";
import { routes } from "@/shared/routes";

async function VerifyCodeContent() {
  const email = await getPendingLoginEmail();
  if (!email) redirect(routes.login);

  return (
    <AuthLayout
      title="Wpisz kod"
      subtitle={
        <>
          Jeśli konto istnieje, wysłaliśmy kod na <strong>{email}</strong>
        </>
      }
      footer={<Link href={routes.login}>Zmień adres e-mail</Link>}
    >
      <VerifyCodeForm />
    </AuthLayout>
  );
}

export default function VerifyCodePage() {
  return (
    <Suspense>
      <VerifyCodeContent />
    </Suspense>
  );
}
