import { Marked } from 'marked';
import { useEffect, useMemo, useState } from 'react';
import logoOnLight from '@flipova/assets/visuals/logos/clear/flipova-inline-color.svg';
import logoOnDark from '@flipova/assets/visuals/logos/clear/flipova-inline-on-dark.svg';
import { locales, useI18n } from '../i18n.js';
import { BASE, byTag, constraints, example, fields, operations, resolve, samples, scopeOf, search, typeOf } from './openapi.js';

const KEYS_URL = 'https://accounts.flipova.fr/developer';
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Decodes the HTML entities marked writes in inline text (&#39; &quot; &amp; &lt; &gt; and numeric ones). */
export function decodeEntities(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
    return named[e.toLowerCase()] ?? m;
  });
}

/** Markdown of a guide to HTML: links between guides stay in the page (#/slug), headings get anchors for the contents. */
export function renderGuide(markdown, slugs) {
  const headings = [];
  const md = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        // the contents show plain text: tags removed, entities (&#39; &amp;…) decoded, React escapes it again
        const plain = decodeEntities(text.replace(/<[^>]+>/g, ''));
        const id = slugify(plain);
        if (depth === 2) headings.push({ id, text: plain });
        return `<h${depth} id="${id}">${text}</h${depth}>`;
      },
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        if (slugs.has(href)) return `<a href="#/${href}">${text}</a>`;
        const external = /^https?:/.test(href);
        return `<a href="${href}"${external ? ' rel="noopener"' : ''}>${text}</a>`;
      },
      table(token) {
        return `<div class="table-wrap">${defaultTable.call(this, token)}</div>`;
      },
    },
  });
  return { html: md.parse(markdown), headings };
}
// the default table renderer of marked, kept to wrap it (wide tables scroll inside their frame, never the page)
function defaultTable(token) {
  let head = '';
  for (const cell of token.header) head += `<th${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</th>`;
  let body = '';
  for (const row of token.rows) body += `<tr>${row.map((cell) => `<td${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</td>`).join('')}</tr>`;
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

const route = () => (typeof location === 'undefined' ? '' : decodeURIComponent(location.hash.replace(/^#\/?/, '')));

function useRoute() {
  const [r, setR] = useState(route);
  useEffect(() => {
    const on = () => { setR(route()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

function Copy({ text }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="ref-copy" onClick={() => navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}>
      {done ? t('apiref.copied') : t('apiref.copy')}
    </button>
  );
}

function Method({ m }) {
  return <span className={`ref-method ref-${m}`}>{m.toUpperCase()}</span>;
}

function Samples({ spec, o }) {
  const { t } = useI18n();
  const all = useMemo(() => samples(spec, o), [spec, o]);
  const [lang, setLang] = useState('curl');
  return (
    <section className="ref-samples" aria-label={t('apiref.examples')}>
      <div className="ref-tabs" role="tablist">
        {Object.keys(all).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={k === lang} onClick={() => setLang(k)}>{k === 'javascript' ? 'JavaScript' : k === 'python' ? 'Python' : 'curl'}</button>
        ))}
        <Copy text={all[lang]} />
      </div>
      <pre><code>{all[lang]}</code></pre>
    </section>
  );
}

function Constraints({ c }) {
  const { t } = useI18n();
  const parts = [c.default !== undefined && t('apiref.default', { value: c.default }), c.enum && t('apiref.enum', { values: c.enum }), c.min !== undefined && t('apiref.min', { value: c.min }), c.max !== undefined && t('apiref.max', { value: c.max })].filter(Boolean);
  return parts.length ? <span className="ref-constraints">{parts.join(' · ')}</span> : null;
}

function FieldTable({ rows, withIn }) {
  const { t } = useI18n();
  if (!rows.length) return null;
  return (
    <div className="table-wrap">
      <table className="ref-fields">
        <thead><tr><th>{t('apiref.name')}</th>{withIn ? <th>{t('apiref.in')}</th> : null}<th>{t('apiref.type')}</th><th>{t('apiref.required')}</th><th>{t('apiref.description')}</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={(r.in ?? '') + r.name}>
              <td style={{ paddingLeft: `${12 + (r.depth ?? 0) * 16}px` }}><code>{r.name}</code></td>
              {withIn ? <td>{t(`apiref.${r.in}`)}</td> : null}
              <td><code>{r.type}</code>{r.nullable ? <span className="ref-muted"> {t('apiref.nullable')}</span> : null}</td>
              <td>{r.required ? t('apiref.yes') : t('apiref.no')}</td>
              <td>{r.description}<Constraints c={r.constraints} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Operation({ spec, o }) {
  const { t } = useI18n();
  const params = (o.op.parameters ?? []).map((p) => {
    const s = resolve(spec, p.schema);
    return { name: p.name, in: p.in, type: typeOf(spec, p.schema), required: !!p.required, nullable: !!s.nullable, description: p.description ?? s.description ?? '', constraints: constraints(spec, p.schema) };
  });
  const body = o.op.requestBody?.content?.['application/json']?.schema;
  const scope = scopeOf(o);
  return (
    <article className="ref-article">
      <p className="ref-crumb">{o.tag}</p>
      <h1>{o.summary}</h1>
      <p className="ref-endpoint"><Method m={o.method} /><code>{o.path}</code><Copy text={BASE + o.path} /></p>
      {o.op.security?.length ? <p className="ref-badges"><span className="ref-badge">{t('apiref.auth')}</span>{scope ? <span className="ref-badge">{t('apiref.scope')} <code>{scope}</code></span> : null}</p> : null}
      {o.description ? <p className="ref-lead">{o.description}</p> : null}
      <Samples spec={spec} o={o} />
      {params.length ? <><h2>{t('apiref.parameters')}</h2><FieldTable rows={params} withIn /></> : null}
      {body ? <><h2>{t('apiref.body')}</h2><FieldTable rows={fields(spec, body)} /><pre className="ref-json"><code>{JSON.stringify(example(spec, body), null, 2)}</code></pre></> : null}
      <h2>{t('apiref.responses')}</h2>
      {Object.entries(o.op.responses ?? {}).map(([code, r]) => {
        const schema = r.content?.['application/json']?.schema;
        return (
          <details key={code} className="ref-response" open={code.startsWith('2')}>
            <summary><span className={`ref-status ref-s${code[0]}`}>{code}</span> {r.description}</summary>
            {schema ? <><FieldTable rows={fields(spec, schema)} /><pre className="ref-json"><code>{JSON.stringify(example(spec, schema), null, 2)}</code></pre></> : null}
          </details>
        );
      })}
    </article>
  );
}

function Guide({ page, slugs, onHeadings }) {
  const { html, headings } = useMemo(() => renderGuide(page.markdown, slugs), [page, slugs]);
  useEffect(() => onHeadings(headings), [headings, onHeadings]);
  return <article className="ref-article ref-prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function ApiReference({ reference, snapshot }) {
  const { t, locale, setLocale } = useI18n();
  const r = useRoute();
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [toc, setToc] = useState([]);
  const pages = useMemo(() => [...(reference.pages ?? [])].sort((a, b) => a.order - b.order), [reference]);
  const slugs = useMemo(() => new Set(pages.map((p) => p.slug)), [pages]);
  const ops = useMemo(() => operations(reference.openapi), [reference]);
  const groups = useMemo(() => {
    const g = new Map();
    for (const p of pages) g.set(p.group, [...(g.get(p.group) ?? []), p]);
    return [...g.entries()];
  }, [pages]);
  const tags = useMemo(() => byTag(ops), [ops]);
  const order = useMemo(() => [...pages.map((p) => ({ key: p.slug, title: p.title })), ...ops.map((o) => ({ key: `ref/${o.id}`, title: o.summary }))], [pages, ops]);
  const current = r || pages[0]?.slug;
  const page = pages.find((p) => p.slug === current);
  const op = current.startsWith('ref/') ? ops.find((o) => o.id === current.slice(4)) : null;
  const at = order.findIndex((x) => x.key === current);
  const hits = useMemo(() => search(reference, ops, query), [reference, ops, query]);
  useEffect(() => { document.title = `${page?.title ?? op?.summary ?? ''} · ${t('apiref.title')}`; }, [page, op, t]);
  const shownToc = page ? toc : [];
  const go = () => { setMenu(false); setQuery(''); };

  return (
    <div className="ref">
      <a className="skip" href="#ref-content">{t('skip')}</a>
      <header className="ref-top">
        <a className="ref-logo" href="/" aria-label={t('apiref.home')}>
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet={logoOnDark} />
            <img src={logoOnLight} width="1190" height="307" alt="" />
          </picture>
        </a>
        <a className="ref-name" href="#/">API</a>
        <button type="button" className="ref-menu-button" aria-expanded={menu} aria-controls="ref-nav" onClick={() => setMenu((m) => !m)}>{t('apiref.menu')}</button>
        <label className="ref-search">
          <span className="visually-hidden">{t('apiref.search')}</span>
          <input type="search" placeholder={t('apiref.search')} value={query} onChange={(e) => setQuery(e.target.value)} />
          {query.trim().length > 1 ? (
            <ul className="ref-hits">
              {hits.length ? hits.map((h) => (
                <li key={h.kind + h.key}><a href={`#/${h.kind === 'op' ? `ref/${h.key}` : h.key}`} onClick={go}><strong>{h.title}</strong>{h.excerpt ? <span>{h.excerpt}</span> : null}</a></li>
              )) : <li className="ref-muted">{t('apiref.noResult')}</li>}
            </ul>
          ) : null}
        </label>
        <a className="ref-key" href={KEYS_URL}>{t('apiref.getKey')}</a>
        <nav aria-label={t('header.language')} className="languages">
          {locales.map((code) => (
            <button key={code} type="button" lang={code} aria-pressed={code === locale} onClick={() => setLocale(code)}>{code.toUpperCase()}</button>
          ))}
        </nav>
      </header>
      <div className="ref-body">
        <nav id="ref-nav" className={`ref-nav${menu ? ' open' : ''}`} aria-label={t('apiref.menu')}>
          <p className="ref-nav-title">{t('apiref.guides')}</p>
          {groups.map(([group, list]) => (
            <div key={group} className="ref-nav-group">
              <p>{group}</p>
              <ul>{list.map((p) => <li key={p.slug}><a href={`#/${p.slug}`} aria-current={p.slug === current ? 'page' : undefined} onClick={go}>{p.title}</a></li>)}</ul>
            </div>
          ))}
          <p className="ref-nav-title">{t('apiref.reference')}</p>
          {tags.map(({ tag, ops: list }) => (
            <div key={tag} className="ref-nav-group">
              <p>{tag}</p>
              <ul>{list.map((o) => <li key={o.id}><a href={`#/ref/${o.id}`} aria-current={`ref/${o.id}` === current ? 'page' : undefined} onClick={go}><Method m={o.method} /><span>{o.path}</span></a></li>)}</ul>
            </div>
          ))}
          <p className="ref-nav-foot"><a href={`${BASE}/openapi.json`}>{t('apiref.spec')}</a> · <a href={`${BASE}/docs`}>{t('apiref.console')}</a></p>
        </nav>
        <main id="ref-content" className="ref-main">
          {snapshot ? <p className="ref-note">{t('apiref.snapshot', { date: snapshot })}</p> : null}
          {page ? <Guide page={page} slugs={slugs} onHeadings={setToc} /> : op ? <Operation spec={reference.openapi} o={op} /> : null}
          <nav className="ref-pager" aria-label={t('apiref.menu')}>
            {at > 0 ? <a href={`#/${order[at - 1].key}`}><small>{t('apiref.previous')}</small>{order[at - 1].title}</a> : <span />}
            {at >= 0 && at < order.length - 1 ? <a className="next" href={`#/${order[at + 1].key}`}><small>{t('apiref.next')}</small>{order[at + 1].title}</a> : null}
          </nav>
        </main>
        {shownToc.length > 1 ? (
          <aside className="ref-toc" aria-label={t('apiref.onThisPage')}>
            <p>{t('apiref.onThisPage')}</p>
            <ul>{shownToc.map((h) => <li key={h.id}><a href={`#/${current}`} onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{h.text}</a></li>)}</ul>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
