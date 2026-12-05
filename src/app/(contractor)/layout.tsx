import { Suspense } from "react";

import { getCompanyName } from "@/backend/accounts/accounts";
import { requireCurrentUser } from "@/backend/auth/current-user";
import { AppShell } from "@/frontend/features/app-shell/AppShell";

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const user = await requireCurrentUser();
  const companyName = (await getCompanyName(user.companyId)) ?? "Moja firma";

  return <AppShell companyName={companyName}>{children}</AppShell>;
}

// Every page in the (contractor) group requires a signed-in user.
// Pages that load company data must still call requireCurrentUser() themselves.
export default function ContractorLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
