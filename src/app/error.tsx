"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-ink px-4 text-center text-cream">
      <h1 className="section-title">The zip got stuck</h1>
      <p className="max-w-[40ch] text-lg font-medium">Something went wrong while loading.</p>
      <button type="button" className="btn btn-primary" onClick={retry}>
        Try again
      </button>
    </main>
  );
}
