import { ArrowUpRight, Facebook, Github, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { heroData } from '../../data/portfolioData';

const profiles = [
  { label: 'Facebook', href: 'https://www.facebook.com/akindu.wimantha/', Icon: Facebook },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/akindu-rupasingha', Icon: Linkedin },
  { label: 'GitHub', href: 'https://github.com/akindu-imantha', Icon: Github },
];

export default function SiteFooter({ language = 'en' }) {
  const isSinhala = language === 'si';
  const [, phone, email] = heroData.meta;

  return (
    <footer className="site-footer" aria-label={isSinhala ? 'සම්බන්ධතා සහ වෙබ් අඩවි තොරතුරු' : 'Contact and site information'}>
      <div className="site-footer-inner">
        <div className="site-footer-main">
          <div className="site-footer-intro">
            <a className="site-footer-brand" href="#top" aria-label="Akindu Imantha, back to top">Akindu<span>.</span></a>
            <p>{isSinhala ? 'අපි එකට හොඳ දෙයක් ගොඩනඟමු.' : "Let's build something meaningful together."}</p>
          </div>

          <div className="site-footer-contact">
            <h2>{isSinhala ? 'සම්බන්ධ වන්න' : 'Get in touch'}</h2>
            <a href={`mailto:${email}`}><Mail aria-hidden="true" />{email}</a>
            <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}><Phone aria-hidden="true" />{phone}</a>
            <span><MapPin aria-hidden="true" />Rathnapura, Sri Lanka</span>
          </div>

          <div className="site-footer-social">
            <h2>{isSinhala ? 'සමාජ ජාල' : 'Find me online'}</h2>
            <div className="site-footer-social-links">
              {profiles.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                  <Icon aria-hidden="true" /><span>{label}</span><ArrowUpRight className="site-footer-external" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} Akindu Imantha</span>
          <span>{isSinhala ? 'සැලසුම් කර නිර්මාණය කළේ' : 'Designed and built with care'}</span>
          <a href="#top">{isSinhala ? 'ඉහළට යන්න ↑' : 'Back to top ↑'}</a>
        </div>
      </div>
    </footer>
  );
}
