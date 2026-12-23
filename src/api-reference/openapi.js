/**
 * Reading the OpenAPI 3.1 document of the API: the operations grouped by tag, their parameters and bodies flattened
 * into rows, and ready-to-copy examples (curl, JavaScript, Python). No network, no state: plain functions, tested.
 */
export const BASE = 'https://api.flipova.fr';
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

/** Every operation: { id, method, path, tag, summary, description, op }, in the order of the document. */
export function operations(spec) {
  const out = [];
  for (const [path, item] of Object.entries(spec?.paths ?? {}))
    for (const method of METHODS)
      if (item[method]) {
        const op = item[method];
        out.push({ id: op.operationId ?? `${method}_${path}`, method, path, tag: op.tags?.[0] ?? 'API', summary: op.summary ?? '', description: op.description ?? '', op });
      }
  return out;
}

/** The operations of each tag, tags in their first order of appearance. */
export function byTag(list) {
  const tags = new Map();
  for (const o of list) tags.set(o.tag, [...(tags.get(o.tag) ?? []), o]);
  return [...tags.entries()].map(([tag, ops]) => ({ tag, ops }));
}

/** A schema resolved: $ref followed, anyOf with null folded into nullable. */
export function resolve(spec, schema) {
  let s = schema ?? {};
  for (let i = 0; s.$ref && i < 10; i++) s = s.$ref.replace(/^#\//, '').split('/').reduce((a, k) => a?.[k], spec) ?? {};
  const alts = s.anyOf ?? s.oneOf;
  if (alts?.length === 2 && alts.some((x) => x.type === 'null')) return { ...resolve(spec, alts.find((x) => x.type !== 'null')), nullable: true };
  if (Array.isArray(s.type) && s.type.includes('null')) return { ...s, type: s.type.find((x) => x !== 'null'), nullable: true };
  return s;
}

/** A short name for the type of a schema: string, integer, uuid, array of object, ... */
export function typeOf(spec, schema) {
  const s = resolve(spec, schema);
  if (s.type === 'array') return `array<${typeOf(spec, s.items)}>`;
  if (s.format && s.type === 'string') return s.format;
  if (s.enum) return s.enum.map((v) => JSON.stringify(v)).join(' | ');
  return s.type ?? (s.properties ? 'object' : 'any');
}

/** The constraints of a schema, as { default, enum, min, max } (whatever applies). */
export function constraints(spec, schema) {
  const s = resolve(spec, schema);
  const c = {};
  if (s.default !== undefined) c.default = JSON.stringify(s.default);
  if (s.enum) c.enum = s.enum.join(', ');
  const min = s.minimum ?? s.minLength ?? s.minItems;
  const max = s.maximum ?? s.maxLength ?? s.maxItems;
  if (min !== undefined) c.min = min;
  if (max !== undefined) c.max = max;
  if (s.pattern) c.pattern = s.pattern;
  return c;
}

/** The fields of an object schema as rows { name, type, required, nullable, description, constraints, depth }, nested ones indented. */
export function fields(spec, schema, depth = 0, prefix = '') {
  const s = resolve(spec, schema);
  const target = s.type === 'array' ? resolve(spec, s.items) : s;
  if (!target.properties || depth > 3) return [];
  const req = new Set(target.required ?? []);
  return Object.entries(target.properties).flatMap(([name, sub]) => {
    const r = resolve(spec, sub);
    const row = { name: prefix + name, type: typeOf(spec, sub), required: req.has(name), nullable: !!r.nullable, description: r.description ?? '', constraints: constraints(spec, sub), depth };
    return [row, ...fields(spec, sub, depth + 1, `${prefix}${name}${r.type === 'array' ? '[].' : '.'}`)];
  });
}

// realistic values for the usual field names, so the examples read like real calls
const SAMPLE = {
  title: 'Capitales du monde', description: 'Les capitales, pays par pays.', front: 'France', back: 'Paris', q: 'anatomie',
  category: 'geographie', language: 'fr', author: 'flipova', username: 'flipova', name: 'Flipova', plan: 'PREMIUM',
  body: 'Trois astuces pour réviser mieux.', tag: 'revision', type: 'text', kind: 'person', visibility: 'private',
};

/** An example value for a schema (the documented example, else one built from the types and the field name). */
export function example(spec, schema, depth = 0, key = '') {
  const s = resolve(spec, schema);
  if (s.example !== undefined) return s.example;
  if (s.default !== undefined && !(Array.isArray(s.default) && !s.default.length)) return s.default;
  if (s.enum) return s.enum[0];
  if (depth > 4) return null;
  switch (s.type) {
    case 'object': return Object.fromEntries(Object.entries(s.properties ?? {}).map(([k, v]) => [k, example(spec, v, depth + 1, k)]));
    case 'array': return key === 'scopes' ? ['read:public', 'read:me'] : key === 'tags' ? ['revision'] : key === 'cards' ? [{ front: 'France', back: 'Paris' }, { front: 'Japon', back: 'Tokyo' }].map((c) => (resolve(spec, s.items).properties ? c : example(spec, s.items, depth + 1))) : [example(spec, s.items, depth + 1, key)];
    case 'integer': case 'number': return { cards: 42, likes: 12, followers: 128, public_decks: 7, rate_per_min: 60, added: 2, limit: 20 }[key] ?? s.minimum ?? 0;
    case 'boolean': return true;
    default:
      if (s.format === 'uuid') return '5b0c7a7e-3f0e-4c38-9a77-1b1f0f2f3c11';
      if (s.format === 'date-time') return '2026-12-23T08:30:00Z';
      return SAMPLE[key] ?? 'string';
  }
}

const jsonBody = (op) => op.requestBody?.content?.['application/json']?.schema;

/** The examples of an operation: curl, JavaScript (fetch) and Python (requests), with the key from the environment. */
export function samples(spec, o) {
  const body = jsonBody(o.op);
  const data = body ? JSON.stringify(example(spec, body), null, 2) : null;
  const path = o.path.replace(/\{(\w+)\}/g, (_, p) => (p === 'id' ? '5b0c7a7e-3f0e-4c38-9a77-1b1f0f2f3c11' : p === 'username' ? 'flipova' : `<${p}>`));
  const url = BASE + path;
  const auth = o.op.security?.length;
  const M = o.method.toUpperCase();
  const curl = [`curl${M === 'GET' ? '' : ` -X ${M}`} "${url}"`, auth ? '  -H "Authorization: Bearer $FLIPOVA_API_KEY"' : null, data ? '  -H "Content-Type: application/json"' : null, data ? `  -d '${JSON.stringify(JSON.parse(data))}'` : null].filter(Boolean).join(' \\\n');
  const js = [
    `const res = await fetch("${url}", {`,
    M === 'GET' ? null : `  method: "${M}",`,
    `  headers: {${auth ? ' Authorization: `Bearer ${process.env.FLIPOVA_API_KEY}`,' : ''}${data ? ' "Content-Type": "application/json",' : ''} },`,
    data ? `  body: JSON.stringify(${data.replace(/\n/g, '\n  ')}),` : null,
    '});',
    'const body = await res.json();',
    'if (!res.ok) throw new Error(body.error.message);',
  ].filter(Boolean).join('\n');
  const py = [
    'import os, requests',
    '',
    `r = requests.${o.method}(`,
    `    "${url}",`,
    auth ? '    headers={"Authorization": f"Bearer {os.environ[\'FLIPOVA_API_KEY\']}"},' : null,
    data ? `    json=${data.replace(/true/g, 'True').replace(/false/g, 'False').replace(/null/g, 'None').replace(/\n/g, '\n    ')},` : null,
    '    timeout=10,',
    ')',
    'r.raise_for_status()',
    'print(r.json())',
  ].filter((x) => x !== null).join('\n');
  return { curl, javascript: js, python: py };
}

/** The scope an operation needs, read from its summary or description ("scope write:decks", "read:me"). */
export function scopeOf(o) {
  const m = /\b(read:me|write:decks|write:posts)\b/.exec(`${o.summary} ${o.description}`);
  return m ? m[1] : o.op.security?.length ? 'read:public' : null;
}

/** Full-text search over the guides and the operations: [{ kind, key, title, excerpt }]. */
export function search(reference, list, query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits = [];
  for (const p of reference.pages ?? []) {
    const text = p.markdown.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`|>[\]()_-]/g, ' ').replace(/\s+/g, ' ');
    const i = text.toLowerCase().indexOf(q);
    if (i >= 0 || p.title.toLowerCase().includes(q)) hits.push({ kind: 'guide', key: p.slug, title: p.title, excerpt: i >= 0 ? text.slice(Math.max(0, i - 40), i + 80).trim() : '' });
  }
  for (const o of list) {
    const hay = `${o.method} ${o.path} ${o.summary} ${o.description}`.toLowerCase();
    if (hay.includes(q)) hits.push({ kind: 'op', key: o.id, title: `${o.method.toUpperCase()} ${o.path}`, excerpt: o.summary });
  }
  return hits.slice(0, 20);
}
