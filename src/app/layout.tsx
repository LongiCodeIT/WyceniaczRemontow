import type { Metadata, Viewport } from "next";

import "@/frontend/styles/globals.css";

export const metadata: Metadata = {
  title: "Wyceniacz remontów",
  description: "Wycena remontu z notatki głosowej w kilka minut.",
};

export const viewport: Viewport = {
  themeColor: "#0f5c57",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
