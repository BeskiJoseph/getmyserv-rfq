import type { Metadata } from "next";
import type { ReactNode } from "react";
import { APP_NAME } from "@rfq/shared";
import "./globals.css";
import { Providers } from "../components/providers";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Discover service requests across the UAE.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
