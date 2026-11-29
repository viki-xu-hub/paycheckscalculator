"use client";

import { useState, type FormEvent } from "react";

type Breakdown = { state: number; county: number; city: number; special: number };
type Result =
  | {
      ok: true;
      state: "CA" | "TX";
      precision: "address" | "zip";
      matchedAddress: string;
      rate: number;
      breakdown: Breakdown;
      jurisdiction: string;
      county: string;
      effective: string;
      source: string;
      sourceUrl: string;
      pageHref?: string;
      pageName?: string;
      publishedRate?: number;
      rateChanged: boolean;
      boundary: boolean;
      note: string;
    }
  | { ok: false; error: string; unsupported?: boolean };

const pct = (n: number) => `${Number(n.toFixed(3))}%`;

export default function RateLookup() {
  const [mode, setMode] = useState<"address" | "zip">("address");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function switchMode(next: "address" | "zip") {
    setMode(next);
    setValue("");
    setResult(null);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    if (!query) {
      setError(mode === "address" ? "Enter a street address." : "Enter a five-digit ZIP code.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(
        `/api/rate-lookup?${mode}=${encodeURIComponent(query)}`,
        { headers: { accept: "application/json" } },
      );
      const data = (await response.json()) as Result;
      if (!data.ok) {
        setError(data.error || "No rate found for that address.");
      } else {
        setResult(data);
      }
    } catch {
      setError("The lookup service is unavailable. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rate-lookup">
      <form onSubmit={submit}>
        <div className="frequency-grid">
          <button
            type="button"
            className={mode === "address" ? "active" : ""}
            onClick={() => switchMode("address")}
          >
            Street address
            <small>Most accurate</small>
          </button>
          <button
            type="button"
            className={mode === "zip" ? "active" : ""}
            onClick={() => switchMode("zip")}
          >
            ZIP code
            <small>Centroid estimate</small>
          </button>
        </div>

        <label className="field rate-lookup-field">
          <span>{mode === "address" ? "Street address" : "ZIP code"}</span>
          <input
            type="text"
            inputMode={mode === "zip" ? "numeric" : "text"}
            autoComplete={mode === "zip" ? "postal-code" : "street-address"}
            placeholder={mode === "address" ? "350 S Grand Ave, Los Angeles, CA 90071" : "90071"}
            value={value}
            onChange={event => setValue(event.target.value)}
          />
          <small>
            {mode === "address"
              ? "Include the street number, city, state and ZIP. California and Texas are supported."
              : "ZIP lookup uses the ZIP code centroid; a ZIP that crosses a city line can be approximate."}
          </small>
        </label>

        <button className="rate-lookup-submit" type="submit" disabled={loading}>
          {loading ? "Looking up…" : "Look up rate"}
        </button>
      </form>

      {error && <p className="rate-lookup-error" role="alert">{error}</p>}

      {result && result.ok && (
        <div className="rate-lookup-result" aria-live="polite">
          <p className="rate-lookup-kicker">
            {result.state === "CA" ? "California" : "Texas"} · {result.precision === "address" ? "address match" : "ZIP centroid"}
          </p>
          <p className="rate-lookup-rate">{pct(result.rate)}</p>
          <p className="rate-lookup-where">
            {result.jurisdiction}
            {result.county ? ` · ${result.county}` : ""}
          </p>
          <p className="rate-lookup-address">{result.matchedAddress}</p>

          <div className="rate-lookup-breakdown">
            <div><span>State</span><b>{pct(result.breakdown.state)}</b></div>
            <div><span>County</span><b>{pct(result.breakdown.county)}</b></div>
            <div><span>City</span><b>{pct(result.breakdown.city)}</b></div>
            <div><span>Special district</span><b>{pct(result.breakdown.special)}</b></div>
            <div className="rate-lookup-total"><span>Combined</span><b>{pct(result.rate)}</b></div>
          </div>

          <p className="rate-lookup-effective">Effective {result.effective}</p>
          <p className="rate-lookup-note">{result.note}</p>

          <div className="rate-lookup-actions">
            {result.pageHref && (
              <a className="text-link" href={result.pageHref}>
                Open the {result.pageName ?? result.jurisdiction} rate page →
              </a>
            )}
            <a className="text-link" href={result.sourceUrl} target="_blank" rel="noopener noreferrer">
              {result.source} source →
            </a>
          </div>
        </div>
      )}

      <p className="rate-lookup-fine">
        Rates come from the CDTFA sales and use tax boundary layer for California and the Texas Comptroller
        Q4 2026 boundaries plus the October 2026 local rate table. District taxes change quarterly; confirm
        large purchases against the official source.
      </p>
    </div>
  );
}
