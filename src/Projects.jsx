import { useEffect, useState } from 'react';
import CopyCommand from './CopyCommand.jsx';
import Icon from './Icon.jsx';
import { useI18n } from './i18n.js';
import { projects } from './links.js';
import { downloadOf, fetchReleases } from './releases.js';

function storage() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** The file of the latest release (a .vsix), linked directly; the releases page while it is read or when it cannot be. */
function Download({ project }) {
  const { t } = useI18n();
  const [file, setFile] = useState(null);
  useEffect(() => {
    let live = true;
    fetchReleases(project.releases, { storage: storage() })
      .then((releases) => {
        const latest = releases.find((r) => !r.prerelease) ?? releases[0];
        if (live) setFile(latest ? downloadOf(latest, project.download) : null);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [project.releases, project.download]);
  const href = file?.url ?? `https://github.com/${project.releases}/releases/latest`;
  return (
    <a className="button" href={href} download={file ? file.name : undefined} title={file ? file.name : undefined}>
      <Icon name="package" />
      {file ? t('actions.download') : t('actions.downloadLatest')}
    </a>
  );
}

/** The page of the extension on Open VSX (open-vsx.org/extension/<publisher>/<name>): install from there or from the editor. */
function OpenVsx({ id }) {
  const { t } = useI18n();
  const [publisher, name] = id.split('.');
  const label = t('actions.openVsx');
  return (
    <a className="button secondary" href={`https://open-vsx.org/extension/${publisher}/${name}`}>
      <Icon name="code" />
      {label === 'actions.openVsx' ? 'Open on Open VSX' : label}
    </a>
  );
}

/** Screenshots of a project, side by side, scrolling sideways on a phone. */
function Screens({ project, name }) {
  const { t } = useI18n();
  return (
    <ul className="screens" aria-label={t('projects.screens', { name })}>
      {project.screens.map((src) => (
        <li key={src}>
          <a href={src}>
            <img src={src} alt="" loading="lazy" decoding="async" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Project({ project }) {
  const { t } = useI18n();
  const name = t(`projects.${project.id}.name`);
  const hidden = <span className="visually-hidden"> ({name})</span>;
  return (
    <li className="row">
      <div className="row-text">
        <h3>{name}</h3>
        <p>{t(`projects.${project.id}.summary`)}</p>
      </div>
      <div className="row-actions">
        {project.install ? <CopyCommand command={project.install} /> : null}
        {(project.download && project.releases) || project.vscode ? (
          <div className="button-row">
            {project.download && project.releases ? <Download project={project} /> : null}
            {project.vscode ? <OpenVsx id={project.vscode} /> : null}
          </div>
        ) : null}
        <ul className="links">
          {project.docs ? (
            <li><a href={project.docs}><Icon name="book" />{t('actions.docs')}{hidden}</a></li>
          ) : null}
          <li><a href={project.source}><Icon name="code" />{t('actions.source')}{hidden}</a></li>
          {project.npm ? (
            <li><a href={project.npm}><Icon name="package" />{t('actions.npm')}{hidden}</a></li>
          ) : null}
        </ul>
      </div>
      {project.screens?.length ? <Screens project={project} name={name} /> : null}
    </li>
  );
}

export default function Projects() {
  const { t } = useI18n();
  return (
    <section className="section" aria-labelledby="projects-title">
      <div className="section-head">
        <h2 id="projects-title">{t('projects.title')}</h2>
        <p>{t('projects.lede')}</p>
      </div>
      <ul className="rows">
        {projects.map((project) => <Project key={project.id} project={project} />)}
      </ul>
    </section>
  );
}
