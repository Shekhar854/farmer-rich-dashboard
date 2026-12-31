/**
 * Daily government mandi prices (Agmarknet data, updated once daily).
 *
 * Fetch order:
 * 1. Official data.gov.in API, if a free key is set in env DATA_GOV_API_KEY.
 *    Dataset: "Current Daily Price of Various Commodities from Various
 *    Markets (Mandi)", Ministry of Agriculture and Farmers Welfare.
 * 2. Free keyless API at api.dharun.dev, which republishes the same
 *    Agmarknet / data.gov.in dataset (Government Open Data License - India).
 *    No key needed, so daily rates work out of the box.
 * If both fail, this throws and the controller falls back to saved records.
 */
const RESOURCE_URL =
  'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';
const KEYLESS_URL = 'https://api.dharun.dev/v1/mandi';

const OFFICIAL_SOURCE = 'data.gov.in (Agmarknet)';
const KEYLESS_SOURCE = 'Agmarknet via data.gov.in (free API)';
const KEYLESS_ATTRIBUTION =
  'Mandi prices from Agmarknet, published on data.gov.in (Government Open Data License - India), via api.dharun.dev';

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // refetch after 6 hours or on a new day
const cache = new Map(); // key: state|commodity|limit -> { date, fetchedAt, prices, source, attribution }

function parseArrivalDate(value) {
  // data.gov.in sends DD/MM/YYYY; the keyless API sends YYYY-MM-DD
  if (!value) return null;
  const match = String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) return new Date(Date.UTC(+match[3], +match[2] - 1, +match[1]));
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toNumber(value) {
  const num = Number(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(num) ? num : null;
}

function normalizeRecord(record) {
  return {
    state: record.state?.trim(),
    district: record.district?.trim(),
    market: record.market?.trim(),
    commodity: record.commodity?.trim(),
    variety: record.variety?.trim(),
    grade: record.grade?.trim(),
    arrivalDate: parseArrivalDate(record.arrival_date || record.date),
    minPrice: toNumber(record.min_price),
    maxPrice: toNumber(record.max_price),
    modalPrice: toNumber(record.modal_price)
  };
}

async function fetchJson(url, label) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
  } catch (err) {
    const error = new Error(`Could not reach ${label}: ${err.message}`);
    error.code = 'FETCH_FAILED';
    throw error;
  } finally {
    clearTimeout(timeout);
  }
  if (!response.ok) {
    const error = new Error(`${label} responded with HTTP ${response.status}.`);
    error.code = 'FETCH_FAILED';
    throw error;
  }
  return response.json().catch(() => null);
}

async function fetchFromDataGov({ state, commodity, safeLimit }) {
  const params = new URLSearchParams({
    'api-key': process.env.DATA_GOV_API_KEY,
    format: 'json',
    limit: String(safeLimit),
    offset: '0'
  });
  if (state) params.set('filters[state]', state);
  if (commodity) params.set('filters[commodity]', commodity);

  const data = await fetchJson(`${RESOURCE_URL}?${params.toString()}`, 'data.gov.in');
  const records = Array.isArray(data?.records) ? data.records : [];
  return {
    prices: records
      .map(normalizeRecord)
      .filter((p) => p.commodity && p.market && p.modalPrice !== null),
    source: OFFICIAL_SOURCE,
    attribution: 'Mandi prices from Agmarknet, published on data.gov.in'
  };
}

async function fetchFromKeyless({ state, commodity, safeLimit }) {
  const params = new URLSearchParams({ limit: String(safeLimit) });
  if (state) params.set('state', state);
  if (commodity) params.set('commodity', commodity);

  const data = await fetchJson(`${KEYLESS_URL}?${params.toString()}`, 'api.dharun.dev');
  const records = Array.isArray(data?.data) ? data.data : [];
  return {
    prices: records
      .map(normalizeRecord)
      .filter((p) => p.commodity && p.market && p.modalPrice !== null),
    source: KEYLESS_SOURCE,
    attribution: data?.meta?.source?.attribution || KEYLESS_ATTRIBUTION
  };
}

async function fetchGovMandiPrices({ state, commodity, limit = 100, force = false } = {}) {
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 500);
  const cacheKey = `${state || ''}|${commodity || ''}|${safeLimit}`;
  const today = new Date().toDateString();
  const cached = cache.get(cacheKey);
  if (!force && cached && cached.date === today && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      prices: cached.prices,
      source: cached.source,
      attribution: cached.attribution,
      fetchedAt: cached.fetchedAt,
      fromCache: true
    };
  }

  const attempts = [];
  if (process.env.DATA_GOV_API_KEY) attempts.push(fetchFromDataGov);
  attempts.push(fetchFromKeyless);

  let lastError = null;
  for (const attempt of attempts) {
    try {
      const { prices, source, attribution } = await attempt({ state, commodity, safeLimit });
      if (!prices.length) continue; // empty result: try the next source
      const fetchedAt = Date.now();
      cache.set(cacheKey, { date: today, fetchedAt, prices, source, attribution });
      return { prices, source, attribution, fetchedAt, fromCache: false };
    } catch (err) {
      lastError = err;
    }
  }

  const error = lastError || new Error('No mandi price records returned for this filter.');
  if (!error.code) error.code = 'EMPTY';
  throw error;
}

module.exports = { fetchGovMandiPrices, OFFICIAL_SOURCE, KEYLESS_SOURCE };
