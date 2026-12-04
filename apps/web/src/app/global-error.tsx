"use client";

/**
 * The last resort, when even the layout fails. It replaces the whole page, so it
 * carries its own small styles.
 */
import { DIR, LOCALE } from "@/config/i18n";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang={LOCALE} dir={DIR}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#090a0f",
          color: "#eeedf4",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <main>
          <h1 style={{ fontWeight: 400 }}>Something broke.</h1>
          <p style={{ color: "#a7a9ba" }}>Please try again in a moment.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: 48,
              padding: "0 24px",
              border: 0,
              borderRadius: 999,
              background: "#eeedf4",
              color: "#090a0f",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
