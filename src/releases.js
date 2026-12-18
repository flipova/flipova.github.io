const REGISTRY = 'https://registry.npmjs.org';
const SITE = 'https://www.npmjs.com';
const TTL = 10 * 60 * 1000;

/** The versions of a package the page shows, newest first: version, date, prerelease. `created`/`modified` are not versions. */
export function parseReleases(meta, limit = 5) {
  const time = meta?.time;
  if (!time || typeof time !== 'object') return [];
  return Object.keys(time)
    .filter((version) => version !== 'created' && version !== 'modified')
    .map((version) => ({ version, date: typeof time[version] === 'string' ? time[version] : null, prerelease: version.includes('-') }))
    .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
    .slice(0, limit)
    .map((r) => ({ ...r, name: r.version }));
}

/** The address of a version on the npm site. */
export const npmVersionUrl = (pkg, version) => `${SITE}/package/${pkg}/v/${version}`;

/** The latest versions of a package (`@scope/name` or `name`): from the session's cache when recent, else from the public npm registry. Throws when unreadable. */
export async function fetchReleases(pkg, { fetchImpl = fetch, storage = null, now = Date.now(), limit = 5 } = {}) {
  const key = `flipova-npm:${pkg}`;
  try {
    const hit = JSON.parse(storage?.getItem(key) ?? 'null');
    if (hit && now - hit.at < TTL) return hit.releases;
  } catch {
    /* an unreadable cache is no cache */
  }
  const response = await fetchImpl(`${REGISTRY}/${pkg.replace('/', '%2F')}`, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`npm answered ${response.status}`);
  const releases = parseReleases(await response.json(), limit).map((r) => ({ ...r, url: npmVersionUrl(pkg, r.version) }));
  try {
    storage?.setItem(key, JSON.stringify({ at: now, releases }));
  } catch {
    /* not remembered */
  }
  return releases;
}