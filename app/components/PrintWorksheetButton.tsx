"use client";

import type { MouseEvent } from "react";

/**
 * Prints only the `.worksheet-print` block(s) inside the article that holds this
 * button (see `html.print-worksheet` and `.print-target` in globals.css), so
 * "Save as PDF" in the browser's print dialog produces a clean worksheet PDF.
 * A page can carry several printable articles, e.g. one per tax year.
 */
export default function PrintWorksheetButton({ label = "Print or save as PDF" }: { label?: string }) {
  function print(e: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const target = e.currentTarget.closest("article");
    target?.classList.add("print-target");
    root.classList.add("print-worksheet");
    const done = () => {
      root.classList.remove("print-worksheet");
      target?.classList.remove("print-target");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
  }
  return (
    <button type="button" className="print-worksheet-button" onClick={print}>
      {label}
    </button>
  );
}
