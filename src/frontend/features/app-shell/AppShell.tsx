import { logoutAction } from "@/backend/auth/actions";
import { Button } from "@/frontend/components/Button";

import styles from "./AppShell.module.css";

type AppShellProps = {
  companyName: string;
  children: React.ReactNode;
};

export function AppShell({ companyName, children }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <header className={styles.appbar}>
        <span className={styles.company}>{companyName}</span>
        <form action={logoutAction}>
          <Button type="submit" variant="ghost">
            Wyloguj
          </Button>
        </form>
      </header>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
