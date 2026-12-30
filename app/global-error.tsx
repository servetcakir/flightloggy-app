"use client";

import { PageProblem } from "@/components/page-problem";
import "./globals.css";

/** For errors in the layout itself, so it brings its own html and body. */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body className="app-gradient min-h-screen font-sans antialiased text-slate-100">
        <PageProblem error={error} />
      </body>
    </html>
  );
}
