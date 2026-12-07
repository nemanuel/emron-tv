// Builds the app's channel catalog from the iptv-org API.
//
// Usage:
//   node scripts/build-catalog.mjs [--out public/catalog] [--check] [--langs ara,eng]
//
// --check  probes every stream and keeps only those a browser can play (https + CORS),
//          plus HLS streams without CORS, which only Safari/iOS can play natively.
// --langs  limits the catalog to these ISO 639-3 languages (handy for local development).
//
// Output:
//   <out>/index.json         languages, countries and categories that have channels
//   <out>/lang/<code>.json   the channels of one language
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const API = 'https://iptv-org.github.io/api/';
// The site's address: streams are checked for CORS headers that allow it.
const ORIGIN = 'https://tv.emron.app';
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const TIMEOUT = 12_000;
const CONCURRENCY = 48;

const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const OUT = argValue('--out', 'public/catalog');
const CHECK = args.includes('--check');
const LANGS = argValue('--langs', '')
  .split(',')
  .map((l) => l.trim())
  .filter(Boolean);

const getJson = async (file) => {
  const res = await fetch(API + file);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return res.json();
};

// ---------- stream health check ----------

async function readSome(res, max) {
  const reader = res.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks = [];
  let n = 0;
  while (n < max) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(Buffer.from(value));
    n += value.length;
  }
  reader.cancel().catch(() => {});
  return Buffer.concat(chunks);
}

async function request(url, range) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const headers = { Origin: ORIGIN, 'User-Agent': UA };
    if (range) headers.Range = 'bytes=0-2047';
    const res = await fetch(url, { headers, redirect: 'follow', signal: ctrl.signal });
    const acao = res.headers.get('access-control-allow-origin');
    const body = await readSome(res, 64 * 1024);
    return {
      ok: res.ok,
      finalUrl: res.url,
      cors: acao === '*' || acao === ORIGIN,
      text: body.toString('utf8'),
      firstByte: body[0],
    };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

const firstUri = (text, base) => {
  const line = text.split(/\r?\n/).find((l) => l.trim() && !l.startsWith('#'));
  return line ? new URL(line.trim(), base).href : null;
};

/** Follows master playlist -> media playlist -> first segment. */
async function probe(url) {
  const steps = [];
  let current = url;
  let kind = 'hls';
  for (let depth = 0; depth < 3 && current; depth++) {
    const isSegment = depth > 0 && !/\.m3u8?(\?|$)/i.test(current);
    const res = await request(current, isSegment);
    if (!res.ok) return 'dead';
    steps.push({ cors: res.cors, mixed: res.finalUrl.startsWith('http:') });
    const isPlaylist = res.text.trimStart().startsWith('#EXTM3U');
    if (depth === 0 && !isPlaylist) {
      if (res.firstByte !== 0x47) return 'dead'; // not MPEG-TS either
      kind = 'ts';
      break;
    }
    if (!isPlaylist) break;
    current = firstUri(res.text, res.finalUrl);
  }
  if (steps.some((s) => s.mixed)) return 'dead'; // blocked on an https page
  if (steps.every((s) => s.cors)) return kind === 'ts' ? 'browser-ts' : 'browser';
  return kind === 'hls' ? 'safari' : 'dead';
}

async function pool(items, fn) {
  const out = new Array(items.length);
  let next = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < items.length) {
        const k = next++;
        out[k] = await fn(items[k]);
        if (++done % 250 === 0) console.error(`checked ${done}/${items.length}`);
      }
    }),
  );
  return out;
}

// ---------- catalog ----------

const [streams, feeds, channels, blocklist, logos, languages, countries, categories] =
  await Promise.all(
    [
      'streams.json',
      'feeds.json',
      'channels.json',
      'blocklist.json',
      'logos.json',
      'languages.json',
      'countries.json',
      'categories.json',
    ].map(getJson),
  );

// Channels removed on request (see the About page), on top of iptv-org's own blocklist.
const removed = JSON.parse(readFileSync(new URL('removed-channels.json', import.meta.url), 'utf8'));
const blocked = new Set([...blocklist.map((b) => b.channel), ...removed.map((r) => r.channel)]);
const channelById = new Map(channels.map((c) => [c.id, c]));
const feedByKey = new Map(feeds.map((f) => [`${f.channel}@${f.id}`, f]));
const mainFeed = new Map(feeds.filter((f) => f.is_main).map((f) => [f.channel, f]));

const logoByChannel = new Map();
for (const l of logos) {
  if (l.in_use === false || l.feed) continue;
  if (!logoByChannel.has(l.channel) && l.url.startsWith('https:'))
    logoByChannel.set(l.channel, l.url);
}

const candidates = streams.filter((s) => {
  const c = channelById.get(s.channel);
  if (!c || c.is_nsfw || c.closed || blocked.has(c.id)) return false;
  if (!s.url.startsWith('https:')) return false; // http streams are blocked on an https site
  return true;
});

// Attach the feed (for its languages) to each stream.
const rows = [];
for (const s of candidates) {
  const feed = s.feed ? feedByKey.get(`${s.channel}@${s.feed}`) : mainFeed.get(s.channel);
  const langs = feed?.languages ?? [];
  if (LANGS.length && !langs.some((l) => LANGS.includes(l))) continue;
  rows.push({ stream: s, feed, langs });
}

let health = rows.map(() => 'unchecked');
if (CHECK) {
  console.error(`checking ${rows.length} streams...`);
  health = await pool(rows, (r) => probe(r.stream.url));
}

const rank = { browser: 0, 'browser-ts': 1, unchecked: 2, safari: 3 };
const byLang = new Map();
rows.forEach((row, i) => {
  const h = health[i];
  if (h === 'dead') return;
  const s = row.stream;
  const c = channelById.get(s.channel);
  for (const lang of row.langs) {
    if (LANGS.length && !LANGS.includes(lang)) continue;
    const list = byLang.get(lang) ?? new Map();
    byLang.set(lang, list);
    const entry = list.get(c.id) ?? {
      id: c.id,
      name: c.name,
      categories: c.categories ?? [],
      // The channel's home country (ISO 3166-1 alpha-2), used by the country filter.
      country: c.country || undefined,
      logo: logoByChannel.get(c.id),
      streams: [],
    };
    entry.streams.push({
      url: s.url,
      quality: s.quality ?? undefined,
      safariOnly: h === 'safari' || undefined,
      notAlwaysOn: s.labels?.includes('Not 24/7') || undefined,
      geoBlocked: s.labels?.includes('Geo-blocked') || undefined,
      _rank: rank[h] + (s.referrer || s.user_agent ? 0.5 : 0),
    });
    list.set(c.id, entry);
  }
});

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'lang'), { recursive: true });

const index = { builtAt: new Date().toISOString(), checked: CHECK, languages: [] };
const usedCountries = new Set();
const usedCategories = new Set();
const langName = new Map(languages.map((l) => [l.code, l.name]));

for (const [lang, list] of byLang) {
  const out = [...list.values()]
    .map((e) => {
      e.streams.sort((a, b) => a._rank - b._rank);
      e.streams.forEach((s) => delete s._rank);
      if (e.country) usedCountries.add(e.country);
      e.categories.forEach((c) => usedCategories.add(c));
      return e;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  writeFileSync(join(OUT, 'lang', `${lang}.json`), JSON.stringify(out));
  index.languages.push({ code: lang, name: langName.get(lang) ?? lang, channels: out.length });
}

index.languages.sort((a, b) => b.channels - a.channels);
index.countries = countries
  .filter((c) => usedCountries.has(c.code))
  .map((c) => ({ code: c.code, name: c.name, flag: c.flag }))
  .sort((a, b) => a.name.localeCompare(b.name));
index.categories = categories
  .filter((c) => usedCategories.has(c.id))
  .map((c) => ({ id: c.id, name: c.name }));
writeFileSync(join(OUT, 'index.json'), JSON.stringify(index));

const total = index.languages.reduce((n, l) => n + l.channels, 0);
console.error(`wrote ${index.languages.length} languages, ${total} channel entries to ${OUT}`);
