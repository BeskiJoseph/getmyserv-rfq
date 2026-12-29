import { APP_NAME } from "@rfq/shared";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-semibold">{APP_NAME}</h1>
      <p className="mt-3 text-slate-600">
        Development foundation. The request marketplace is not implemented yet.
      </p>
    </main>
  );
}
