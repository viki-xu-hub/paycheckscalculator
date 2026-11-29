import zipCentroidsRaw from "../data/zip-centroids.json";
import txRatesRaw from "../data/tx-rate-codes.json";
import { salesTaxLocations } from "./salesTax";

type ZipCentroid = { lat: number; lon: number; state: string };
const zipCentroids = zipCentroidsRaw as Record<string, ZipCentroid>;
const txRates = txRatesRaw as Record<string, number>;

const CENSUS =
  "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress";
const ARCGIS_GEOCODER =
  "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates";
const PHOTON = "https://photon.komoot.io/api/";
const STATE_ABBR: Record<string, string> = { California: "CA", Texas: "TX" };
const CA_LAYER =
  "https://services6.arcgis.com/snwvZ3EmaoXJiugR/arcgis/rest/services/California_Sales_and_Use_Tax_Rates/FeatureServer/0/query";
const TX_LAYER =
  "https://services.arcgis.com/8BKVd7DzccTE7TwW/arcgis/rest/services/Sales_Tax_Boundaries/FeatureServer";

export type LookupBreakdown = {
  state: number;
  county: number;
  city: number;
  special: number;
};

export type LookupResult =
  | {
      ok: true;
      state: "CA" | "TX";
      precision: "address" | "zip";
      matchedAddress: string;
      rate: number;
      breakdown: LookupBreakdown;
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
const round = (n: number) => Math.round(n * 1000) / 1000;
const title = (s: string) =>
  s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

type Point = { lat: number; lon: number };

async function fetchJson(url: string, revalidate: number): Promise<unknown> {
  const res = await fetch(url, { next: { revalidate } });
  const contentType = res.headers.get("content-type") ?? "";
  const text = await res.text();
  if (!res.ok || !contentType.includes("json")) {
    throw new Error(`Rate service returned ${res.status} ${contentType}`);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("Rate service returned non-JSON data");
  }
}

async function geocodeAddress(address: string): Promise<{ point: Point; matchedAddress: string; state?: string } | null> {
  // Census first: free and precise for US street addresses. It can return an
  // HTML error page from some datacenter IPs, so every layer falls through to
  // the ArcGIS World Geocoder instead of failing the whole lookup.
  try {
    const url = `${CENSUS}?address=${encodeURIComponent(address)}&benchmark=Public_AR_Current&format=json`;
    const json = (await fetchJson(url, 86400)) as {
      result?: {
        addressMatches?: {
          matchedAddress: string;
          coordinates: { x: number; y: number };
          addressComponents?: { state?: string };
        }[];
      };
    };
    const match = json.result?.addressMatches?.[0];
    if (match) {
      return {
        point: { lat: match.coordinates.y, lon: match.coordinates.x },
        matchedAddress: match.matchedAddress,
        state: match.addressComponents?.state,
      };
    }
  } catch {
    // Fall through to ArcGIS.
  }

  try {
    const url = `${ARCGIS_GEOCODER}?SingleLine=${encodeURIComponent(address)}&f=json&maxLocations=1&outFields=RegionAbbr,Region,Match_addr`;
    const json = (await fetchJson(url, 86400)) as {
      candidates?: {
        address?: string;
        location?: { x: number; y: number };
        attributes?: Record<string, string>;
      }[];
    };
    const candidate = json.candidates?.[0];
    if (candidate?.location) {
      const attributes = candidate.attributes ?? {};
      return {
        point: { lat: candidate.location.y, lon: candidate.location.x },
        matchedAddress: candidate.address ?? attributes.Match_addr ?? address,
        state: attributes.RegionAbbr ?? STATE_ABBR[attributes.Region ?? ""],
      };
    }
  } catch {
    // Fall through to Photon.
  }

  try {
    const url = `${PHOTON}?q=${encodeURIComponent(address)}&limit=1`;
    const json = (await fetchJson(url, 86400)) as {
      features?: {
        geometry?: { coordinates?: number[] };
        properties?: Record<string, string>;
      }[];
    };
    const feature = json.features?.[0];
    const coords = feature?.geometry?.coordinates;
    if (coords && coords.length === 2) {
      const props = feature.properties ?? {};
      const state = STATE_ABBR[props.state ?? ""] ?? (props.state?.length === 2 ? props.state : undefined);
      const matched = [props.housenumber, props.street, props.city, props.state, props.postcode]
        .filter(Boolean)
        .join(", ");
      return {
        point: { lat: coords[1], lon: coords[0] },
        matchedAddress: matched || address,
        state,
      };
    }
  } catch {
    // No match.
  }

  return null;
}

async function queryJson(url: string) {
  return fetchJson(url, 3600);
}

async function lookupCalifornia(point: Point, precision: "address" | "zip", matchedAddress: string): Promise<LookupResult> {
  const params = new URLSearchParams({
    f: "json",
    where: "1=1",
    geometry: JSON.stringify({ x: point.lon, y: point.lat, spatialReference: { wkid: 4326 } }),
    geometryType: "esriGeometryPoint",
    inSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    outFields:
      "JURIS_NAME,County_name,City_name,City_Name_Proper,RATE,StateRate,CountyRate,CityRate,START_DATE,DateStamp",
    returnGeometry: "false",
    resultRecordCount: "10",
  });
  const json = (await queryJson(`${CA_LAYER}?${params.toString()}`)) as {
    features?: { attributes: Record<string, unknown> }[];
  };
  const features = (json.features ?? []).map(f => f.attributes).filter(Boolean);
  if (features.length === 0) {
    return { ok: false, error: "No CDTFA rate polygon covers that address. Check the street address and ZIP code." };
  }
  features.sort((a, b) => Number(b.DateStamp ?? 0) - Number(a.DateStamp ?? 0));
  const a = features[0];
  const rate = round(Number(a.RATE) * 100);
  const state = round(Number(a.StateRate ?? 0.0725) * 100);
  const county = round(Number(a.CountyRate ?? 0) * 100);
  const city = round(Number(a.CityRate ?? 0) * 100);
  const special = round(rate - state - county - city);
  const cityName = String(a.City_Name_Proper ?? a.City_name ?? a.JURIS_NAME ?? "");
  const countyName = `${title(String(a.County_name ?? ""))} County`;
  const effectiveMs = Number(a.START_DATE ?? a.DateStamp ?? 0);
  const effective = effectiveMs > 0 ? new Date(effectiveMs).toISOString().slice(0, 10) : "current quarter";

  const cityPage = salesTaxLocations.find(
    l => l.stateAbbr === "CA" && l.kind === "city" && l.name.toLowerCase() === cityName.toLowerCase(),
  );
  const countyPage = salesTaxLocations.find(
    l => l.stateAbbr === "CA" && l.kind === "county" && l.county.toLowerCase() === countyName.toLowerCase(),
  );
  const page = cityPage ?? countyPage;
  const publishedRate = page?.rate;
  const rateChanged = typeof publishedRate === "number" && Math.abs(publishedRate - rate) > 0.001;
  const boundary = features.length > 1;

  return {
    ok: true,
    state: "CA",
    precision,
    matchedAddress,
    rate,
    breakdown: { state, county, city, special },
    jurisdiction: cityName || title(String(a.JURIS_NAME ?? "")),
    county: countyName,
    effective,
    source: "California Department of Tax and Fee Administration (CDTFA)",
    sourceUrl: "https://cdtfa.ca.gov/taxes-and-fees/rates.aspx",
    pageHref: page ? `/sales-tax/${page.slug}` : "/california-sales-tax-rates",
    pageName: page?.name,
    publishedRate,
    rateChanged,
    boundary,
    note: rateChanged
      ? `The published ${page?.name ?? "city"} page still shows ${pct(publishedRate!)} (effective ${page?.effective ?? "July 1, 2026"}). The official lookup is ${pct(rate)} effective ${effective}. Use the official figure for the purchase date.`
      : boundary
        ? "The address sits on a jurisdiction boundary. Confirm the exact rate with the CDTFA before a large purchase."
        : precision === "zip"
          ? "This is the rate at the ZIP code centroid. If the ZIP spans more than one city or district, enter a full street address for the exact rate."
          : "Address-level rate from the CDTFA sales and use tax boundary layer.",
  };
}

async function lookupTexas(point: Point, precision: "address" | "zip", matchedAddress: string): Promise<LookupResult> {
  const baseParams = {
    f: "json",
    where: "1=1",
    geometry: JSON.stringify({ x: point.lon, y: point.lat, spatialReference: { wkid: 4326 } }),
    geometryType: "esriGeometryPoint",
    inSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    outFields: "*",
    returnGeometry: "false",
    resultRecordCount: "50",
  };
  const layers = await Promise.all(
    [1, 3, 4, 5].map(async layer => {
      const json = (await queryJson(`${TX_LAYER}/${layer}/query?${new URLSearchParams(baseParams).toString()}`)) as {
        features?: { attributes: Record<string, unknown> }[];
      };
      return { layer, features: (json.features ?? []).map(f => f.attributes) };
    }),
  );
  const all = layers.flatMap(l => l.features);
  if (all.length === 0) {
    return { ok: false, error: "No Texas sales tax boundary covers that address. Check the street address and ZIP code." };
  }

  let cityRate = 0;
  let countyRate = 0;
  let specialRate = 0;
  let cityName = "";
  let countyName = "";
  let missingCode = false;
  const specialNames: string[] = [];

  for (const layer of layers) {
    const seen = new Set<string>();
    for (const a of layer.features) {
      const taid = a.TAID == null ? "" : String(a.TAID);
      const local = taid ? txRates[taid] ?? 0 : 0;
      if (taid && txRates[taid] == null) missingCode = true;
      if (layer.layer === 1) {
        cityName = String(a.City_Name ?? "");
        if (String(a.Collects_Tax).toLowerCase() === "yes" || local > 0) cityRate += local;
      } else if (layer.layer === 5) {
        countyName = `${title(String(a.CNTY_NM ?? ""))} County`;
        if (String(a.Collects_Tax).toLowerCase() === "yes" || local > 0) countyRate += local;
      } else {
        if (taid && seen.has(taid)) continue;
        if (taid) seen.add(taid);
        specialRate += local;
        const name = String(a.Transit_Name ?? a.SPD_Name ?? "");
        if (name) specialNames.push(name);
      }
    }
  }

  const local = cityRate + countyRate + specialRate;
  const rawRate = round(6.25 + local * 100);
  const rate = Math.min(8.25, rawRate);
  const state = 6.25;
  const county = round(countyRate * 100);
  const city = round(cityRate * 100);
  const special = round(rate - state - county - city);

  const page = salesTaxLocations.find(
    l => l.stateAbbr === "TX" && l.kind === "city" && l.name.toLowerCase() === cityName.toLowerCase(),
  );
  const publishedRate = page?.rate;
  const rateChanged = typeof publishedRate === "number" && Math.abs(publishedRate - rate) > 0.001;
  const effective = "Q4 2026 (October 2026)";

  return {
    ok: true,
    state: "TX",
    precision,
    matchedAddress,
    rate,
    breakdown: { state, county, city, special },
    jurisdiction: cityName || countyName,
    county: countyName,
    effective,
    source: "Texas Comptroller of Public Accounts",
    sourceUrl: "https://comptroller.texas.gov/taxes/sales/",
    pageHref: page ? `/sales-tax/${page.slug}` : "/sales-tax",
    pageName: page?.name,
    publishedRate,
    rateChanged,
    boundary: all.length > 1,
    note: rateChanged
      ? `The published ${page?.name ?? "city"} page shows ${pct(publishedRate!)}. The Comptroller lookup is ${pct(rate)} for ${effective}. Use the official figure for the purchase date.`
      : precision === "zip"
        ? "This is the rate at the ZIP code centroid. If the ZIP spans more than one city or district, enter a full street address for the exact rate."
        : `City, county, transit and special-district components from the Comptroller's Q4 2026 boundaries and October 2026 rate table${specialNames.length ? ` (${specialNames.join(", ")})` : ""}.${missingCode ? " One local code was missing from the rate table; confirm with the Comptroller." : ""}`,
  };
}

export async function lookupRate(input: { address?: string; zip?: string }): Promise<LookupResult> {
  const address = input.address?.trim();
  const zip = input.zip?.trim();

  let point: Point;
  let matchedAddress: string;
  let precision: "address" | "zip";
  let state: string | undefined;

  if (address) {
    if (address.length < 5 || address.length > 240) {
      return { ok: false, error: "Enter a full street address, including city, state and ZIP." };
    }
    const geo = await geocodeAddress(address);
    if (geo) {
      point = geo.point;
      matchedAddress = geo.matchedAddress;
      precision = "address";
      state = geo.state;
    } else {
      // A full address should still produce a usable answer when the upstream
      // geocoder is unavailable: fall back to the ZIP centroid and label it.
      const zipMatch = address.match(/\b(\d{5})\b/);
      const centroid = zipMatch ? zipCentroids[zipMatch[1]] : undefined;
      if (!centroid) {
        return { ok: false, error: "That address could not be geocoded. Add a street number, city, state and ZIP, or use the ZIP lookup." };
      }
      point = { lat: centroid.lat, lon: centroid.lon };
      matchedAddress = `ZIP ${zipMatch![1]} centroid (address not geocoded)`;
      precision = "zip";
      state = centroid.state;
    }
  } else if (zip) {
    if (!/^\d{5}$/.test(zip)) return { ok: false, error: "Enter a five-digit ZIP code." };
    const centroid = zipCentroids[zip];
    if (!centroid) {
      return { ok: false, error: "That ZIP code is outside the California, Texas and Ohio area this lookup currently covers." };
    }
    point = { lat: centroid.lat, lon: centroid.lon };
    matchedAddress = `ZIP ${zip} centroid`;
    precision = "zip";
    state = centroid.state;
  } else {
    return { ok: false, error: "Enter a street address or a ZIP code." };
  }

  if (state === "CA") return lookupCalifornia(point, precision, matchedAddress);
  if (state === "TX") return lookupTexas(point, precision, matchedAddress);
  return {
    ok: false,
    unsupported: true,
    error: `Address lookup currently supports California and Texas. For ${state ?? "this state"}, open the state or city page and use its calculator.`,
  };
}
