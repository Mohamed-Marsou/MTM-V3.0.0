"use client";

import { BASE } from "@/config/i18n";
import { useEffect } from "react";

/** Shown if a page stops working. The rest of the site stays usable. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="wrap errorPage">
      <p className="kicker">Something broke</p>
      <h1 className="disp h2">
        This page lost <em>its orbit.</em>
      </h1>
      <p className="lead">Trying again usually fixes it. If not, the home page is one step away.</p>
      <div className="actions">
        <button type="button" className="btn" onClick={reset}>
          Try again
        </button>
        {/* A full load, so a broken page state is not carried over. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="btn ghost" href={`${BASE}/`}>
          Go to the home page
        </a>
      </div>
    </main>
  );
}
