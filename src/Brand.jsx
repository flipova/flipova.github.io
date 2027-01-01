import markOnDark from '@flipova/assets/visuals/services/developers/mark-on-dark.svg';
import markOnLight from '@flipova/assets/visuals/services/developers/mark.svg';
import services from '@flipova/assets/visuals/services/services.json';

/** The logo of the service for developers: its mark, in the ink of the reader's theme, and its name as text (never cut). */
export default function Brand({ label }) {
  return (
    <a className="brand" href="/" aria-label={label}>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcSet={markOnDark} />
        <img src={markOnLight} width="559" height="319" alt="" />
      </picture>
      <span>{services.developers.name}</span>
    </a>
  );
}
