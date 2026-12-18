import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { useI18n } from './i18n.js';
import { projects } from './links.js';
import { fetchReleases } from './releases.js';

const VIEW_KEY = 'flipova-releases-view';

function storage() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** The saved view (list or grid), else the list. */
function initialView() {
  try {
    return window.localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list';
  } catch {
    return 'list';
  }
}

function ViewToggle({ view, onChange }) {
  const { t } = useI18n();
  return (
    <div className="view-toggle" role="group" aria-label={t('releases.view.label')}>
      <button type="button" aria-pressed={view === 'list'} onClick={() => onChange('list')}>
        <Icon name="list" size={16} />
        {t('releases.view.list')}
      </button>
      <button type="button" aria-pressed={view === 'grid'} onClick={() => onChange('grid')}>
        <Icon name="grid" size={16} />
        {t('releases.view.grid')}
      </button>
    </div>
  );
}

function ReleaseList({ project, view }) {
  const { t, locale } = useI18n();
  const [state, setState] = useState({ status: 'loading', releases: [] });

  useEffect(() => {
    let live = true;
    fetchReleases(project.package, { storage: storage() })
      .then((releases) => live && setState({ status: 'ready', releases }))
      .catch(() => live && setState({ status: 'unavailable', releases: [] }));
    return () => {
      live = false;
    };
  }, [project.package]);

  const date = (iso) => (iso ? t('releases.on', { date: new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(iso)) }) : '');
  const name = t(`projects.${project.id}.name`);
  const items = state.releases;

  return (
    <div className="release-block">
      <h3>{name}</h3>
      <div aria-live="polite">
        {state.status === 'loading' ? <p className="muted">{t('releases.loading')}</p> : null}
        {state.status === 'unavailable' ? <p className="muted">{t('releases.unavailable')}</p> : null}
        {state.status === 'ready' && items.length === 0 ? <p className="muted">{t('releases.empty')}</p> : null}
        {items.length ? (
          view === 'grid' ? (
            <ul className="releases-grid">
              {items.map((release) => (
                <li key={release.version}>
                  <a className="release-card" href={release.url}>
                    <span className="release-card-top">
                      <span className="release-card-name">{release.name}</span>
                      {release.prerelease ? <span className="tag">{t('releases.prerelease')}</span> : null}
                    </span>
                    <span className="muted release-card-date">{date(release.date)}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="releases">
              {items.map((release) => (
                <li key={release.version}>
                  <a href={release.url}>{release.name}</a>
                  {release.prerelease ? <span className="tag">{t('releases.prerelease')}</span> : null}
                  <span className="muted">{date(release.date)}</span>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </div>
      <p><a href={`${project.npm}?activeTab=versions`}>{t('releases.all')}<span className="visually-hidden"> ({name})</span></a></p>
    </div>
  );
}

export default function Releases() {
  const { t } = useI18n();
  const [view, setView] = useState(initialView);
  const change = (next) => {
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* the choice is simply not remembered */
    }
  };
  const watched = projects.filter((project) => project.package && project.npm);
  if (!watched.length) return null;
  return (
    <section className="section" id="releases" aria-labelledby="releases-title">
      <div className="section-head">
        <h2 id="releases-title">{t('releases.title')}</h2>
        <p>{t('releases.lede')}</p>
      </div>
      <ViewToggle view={view} onChange={change} />
      {watched.map((project) => <ReleaseList key={project.id} project={project} view={view} />)}
    </section>
  );
}