import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { byTag, example, fields, operations, samples, scopeOf, search } from '../src/api-reference/openapi.js';
import { renderGuide } from '../src/api-reference/ApiReference.jsx';

const reference = JSON.parse(readFileSync(new URL('../api-reference/snapshot.json', import.meta.url), 'utf8'));
const spec = reference.openapi;
const ops = operations(spec);

describe('the API reference', () => {
  it('has guides whose links all point to other guides', () => {
    const slugs = new Set(reference.pages.map((p) => p.slug));
    expect(slugs.has('demarrage')).toBe(true);
    for (const p of reference.pages) for (const [, href] of p.markdown.matchAll(/\]\(([a-z0-9-]+)\)/g)) expect(slugs.has(href), `${p.slug} -> ${href}`).toBe(true);
  });

  it('lists every operation, grouped by tag', () => {
    expect(ops.map((o) => `${o.method} ${o.path}`)).toContain('post /v1/decks');
    expect(byTag(ops).map((g) => g.tag)).toContain('Decks');
  });

  it('turns the body of a write into fields and a realistic example', () => {
    const create = ops.find((o) => o.id === 'post_DeckCreate');
    const body = create.op.requestBody.content['application/json'].schema;
    const names = fields(spec, body).map((f) => f.name);
    expect(names).toEqual(expect.arrayContaining(['title', 'visibility', 'cards', 'cards[].front']));
    expect(example(spec, body)).toMatchObject({ title: 'Capitales du monde', cards: [{ front: 'France', back: 'Paris' }, { front: 'Japon', back: 'Tokyo' }] });
    expect(scopeOf(create)).toBe('write:decks');
  });

  it('writes examples that send the key from the environment, never a key', () => {
    for (const o of ops) {
      const s = samples(spec, o);
      expect(s.curl).toContain('https://api.flipova.fr/v1/');
      expect(s.curl).toContain('$FLIPOVA_API_KEY');
      expect(JSON.stringify(s)).not.toMatch(/flp_[0-9a-z]{10}/);
    }
  });

  it('finds guides and routes by text, and keeps links between guides in the page', () => {
    expect(search(reference, ops, 'webhook').some((h) => h.key === 'webhooks')).toBe(true);
    expect(search(reference, ops, '/v1/posts').some((h) => h.kind === 'op')).toBe(true);
    const { html, headings } = renderGuide('## Un titre\n\nVoir [les clés](cles).', new Set(['cles']));
    expect(html).toContain('href="#/cles"');
    expect(headings).toEqual([{ id: 'un-titre', text: 'Un titre' }]);
  });

  it('shows apostrophes of headings as text in the contents, not as entities', () => {
    const { headings } = renderGuide("## Ce que l'API expose", new Set());
    expect(headings[0].text).toBe("Ce que l'API expose");
  });
});
