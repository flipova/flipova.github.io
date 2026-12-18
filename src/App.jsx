import CopyCommand from './CopyCommand.jsx';
import Icon from './Icon.jsx';
import Projects from './Projects.jsx';
import Releases from './Releases.jsx';
import Services from './Services.jsx';
import brandIcon from '@flipova/assets/visuals/logos/flipova-icon-color.png';
import heroImage from '@flipova/assets/visuals/logos/flipova-stack-on-brand.png';
import { locales, useI18n } from './i18n.js';
import { hero, projectById, site } from './links.js';

function Spine() {
  const { t, locale, setLocale } = useI18n();
  return (
    <header className="spine">
      <a className="brand" href="/" aria-label={t('header.home')}>
        <img src={brandIcon} width="52" height="52" alt="" />
      </a>
      <nav className="sections" aria-label={t('meta.title')}>
        <a href="#projects">{t('projects.title')}</a>
        <a href="#releases">{t('releases.title')}</a>
        <a href="#services">{t('services.title')}</a>
      </nav>
      <nav aria-label={t('header.language')} className="languages">
        {locales.map((code) => (
          <button key={code} type="button" lang={code} aria-pressed={code === locale} onClick={() => setLocale(code)}>
            {code.toUpperCase()}
          </button>
        ))}
      </nav>
      <small>
        <a href={site.source}>{t('footer.source')}</a><br />
        <a href={site.license}>{t('footer.license')}</a>
      </small>
    </header>
  );
}

function Hero() {
  const { t } = useI18n();
  const project = projectById(hero.project);
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div>
        <h1 id="hero-title">{t('hero.title')}</h1>
        <p className="lede">{t('hero.lede')}</p>
        <p className="hero-step">{t('hero.install')}</p>
        <CopyCommand command={project.install} large />
        <p className="hero-link">
          <a href={project.docs}>
            <Icon name="book" size={18} />
            {t('hero.docs')}
          </a>
        </p>
      </div>
      <img src={heroImage} alt="" width="500" height="500" />
    </section>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="foot">
      <p>{t('footer.note')}</p>
      <ul>
        <li><a href={site.source}>{t('footer.source')}</a></li>
        <li><a href={site.license}>{t('footer.license')}</a></li>
      </ul>
    </footer>
  );
}

export default function App() {
  const { t } = useI18n();
  return (
    <>
      <a className="skip" href="#content">{t('skip')}</a>
      <Spine />
      <main id="content">
        <Hero />
        <Projects />
        <Releases />
        <Services />
        <Footer />
      </main>
    </>
  );
}