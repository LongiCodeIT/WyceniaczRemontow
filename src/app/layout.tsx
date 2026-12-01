import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wyceniacz remontów",
  description: "Wycena remontu z notatki głosowej w kilka minut.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
