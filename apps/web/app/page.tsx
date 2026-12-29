import { Suspense } from "react";
import { Marketplace } from "../features/requests/marketplace";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="shell">
          <p role="status">Loading marketplace…</p>
        </main>
      }
    >
      <Marketplace />
    </Suspense>
  );
}
