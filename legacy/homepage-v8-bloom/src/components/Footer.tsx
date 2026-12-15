import { contact, site, isPlaceholder } from '../content';
import { Accent } from './Work';
import Meadow from './Meadow';

export default function Footer() {
  const email = isPlaceholder(contact.email) ? null : contact.email;
  const linkedin = isPlaceholder(contact.linkedin) ? null : contact.linkedin;
  return (
    <footer className="field" id="contact" aria-labelledby="contact-title">
      <div className="field__sky" aria-hidden="true"><div className="field__sun" /></div>
      <div className="wrap field__copy">
        <h2 className="h2 field__title" id="contact-title" data-reveal><Accent text={contact.heading} /></h2>
        <p className="lead" data-reveal>{contact.support}</p>
        <ul className="field__links" data-reveal>
          <li>
            {email
              ? <a className="btn btn--solid" href={`mailto:${email}`}><span>{email}</span></a>
              : <span className="btn btn--solid ph" title="Email to be added in content.ts">{contact.email}</span>}
          </li>
          <li>
            {linkedin
              ? <a className="btn btn--ghost" href={linkedin} target="_blank" rel="noopener"><span>LinkedIn</span><span className="sr-only"> (opens in a new tab)</span></a>
              : <span className="btn btn--ghost ph" title="LinkedIn to be added in content.ts">{contact.linkedin}</span>}
          </li>
        </ul>
      </div>
      <div className="field__meadow"><Meadow /></div>
      <div className="field__base wrap">
        <p>© {new Date().getFullYear()} {site.name}</p>
        <p>Grown in full bloom.</p>
      </div>
    </footer>
  );
}
