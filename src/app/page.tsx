import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getCurrentUser } from "@/backend/auth/current-user";
import { routes } from "@/shared/routes";

async function RedirectBySession(): Promise<null> {
  const user = await getCurrentUser();
  redirect(user ? routes.quotes : routes.login);
}

export default function HomePage() {
  return (
    <Suspense>
      <RedirectBySession />
    </Suspense>
  );
}
