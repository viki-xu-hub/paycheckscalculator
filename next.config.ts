import type { NextConfig } from "next";
import { RETIRED_BIWEEKLY_REDIRECTS } from "./app/lib/biweeklyRedirects";

const nextConfig: NextConfig = {
  // AnySites runs the standalone server (see Dockerfile).
  output: "standalone",
  async redirects() {
    return [
      // Thin, orphaned supplemental-pay page superseded by the full bonus page.
      {
        source: "/texas-bonus-commission-paycheck-calculator",
        destination: "/texas-paycheck-calculator-with-bonus",
        // vinext prod emits `permanent ? 308 : 307` and ignores `statusCode`;
        // 308 is treated the same as 301 for consolidation.
        permanent: true,
      },
      // /hourly hub merged into the main hourly calculator, which now lists every rate page.
      {
        source: "/hourly",
        destination: "/hourly-paycheck-calculator",
        permanent: true,
      },
      // Thin Texas hourly page consolidated into the main hourly calculator.
      {
        source: "/texas-hourly-paycheck-calculator",
        destination: "/hourly-paycheck-calculator",
        // vinext prod emits `permanent ? 308 : 307` and ignores `statusCode`;
        // 308 is treated the same as 301 for consolidation.
        permanent: true,
      },
      // Old footer slugs from states.json; the live pages use the locations.ts slugs.
      {
        source: "/district-of-columbia-paycheck-calculator",
        destination: "/washington-dc-paycheck-calculator",
        permanent: true,
      },
      {
        source: "/new-hampshire-paycheck-calculator",
        destination: "/nh-paycheck-calculator",
        permanent: true,
      },
      {
        source: "/west-virginia-paycheck-calculator",
        destination: "/wv-paycheck-calculator",
        permanent: true,
      },
      // Legacy .html URL still known to Google (404 in GSC).
      {
        source: "/hourly-paycheck-calculator.html",
        destination: "/hourly-paycheck-calculator",
        permanent: true,
      },
      // Old /states/ duplicates of the root state pages (noindexed, no internal links left).
      {
        source: "/states/:slug",
        destination: "/:slug",
        permanent: true,
      },
      // Retired /biweekly-pay amount pages (GSC "Discovered – not indexed") → their /hourly or /salary page.
      // Production builds with `next build`, which honours statusCode, so these are true 301s.
      ...Object.entries(RETIRED_BIWEEKLY_REDIRECTS).map(([slug, destination]) => ({
        source: `/biweekly-pay/${slug}`,
        destination,
        statusCode: 301 as const,
      })),
    ];
  },
};

export default nextConfig;
