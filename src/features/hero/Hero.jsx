import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Code2, Globe2, HelpCircle, Mail, MapPin, Moon, Phone, Sun, Terminal } from 'lucide-react';
import PortfolioImageLightbox from '../../components/PortfolioImageLightbox';
import { focusAreas, heroData } from '../../data/portfolioData';
import { trackEvent } from '../../utils/analytics';
import GitHubContributions from './GitHubContributions';
import { fadeInUp, staggerContainer } from '../console/motionVariants';

export function PortfolioImageBar({ data, className = '' }) {
  const [activeItem, setActiveItem] = useState(null);

  if (!data?.items?.length) return null;

  return (
    <>
      <motion.section
        className={`portfolio-image-bar${className ? ` ${className}` : ''}`}
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        aria-label={data.title}
      >
        <div className="portfolio-image-bar-copy">
          <span>{data.title}</span>
          <p>{data.text}</p>
        </div>
        <div className="portfolio-image-strip">
          {data.items.map((item) => (
            <button
              key={`${item.src}-${item.label}`}
              type="button"
              className="portfolio-image-tile"
              aria-label={`View ${item.label}`}
              onClick={() => {
                setActiveItem(item);
                trackEvent('moment_preview_open', { label: item.label });
              }}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                onError={(event) => {
                  if (item.fallbackSrc && event.currentTarget.src !== item.fallbackSrc) {
                    event.currentTarget.src = item.fallbackSrc;
                  }
                }}
              />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </motion.section>
      <PortfolioImageLightbox item={activeItem} onClose={() => setActiveItem(null)} />
    </>
  );
}

export default function Hero({
  content = { heroData, focusAreas, ui: { terminal: 'Terminal' } },
  language = 'en',
  theme = 'dark',
  onLanguageToggle,
  onThemeToggle,
  onGuideOpen,
  onRepeatSectionLink,
  children,
}) {
  const [isProfileImageLoaded, setIsProfileImageLoaded] = useState(false);
  const hero = content.heroData ?? heroData;
  const areas = content.focusAreas ?? focusAreas;
  const ui = content.ui ?? {};
  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  const handleSectionClick = (event, eventName, label) => {
    trackEvent(eventName, { label });
    // A second click on the same fragment won't fire hashchange.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.currentTarget.hash && event.currentTarget.hash === window.location.hash) {
      onRepeatSectionLink?.();
    }
  };

  return (
    <header className="hero">
      <motion.nav
        className="topbar" data-tour="topbar"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="brand">{language === 'si' ? 'අකිඳු ඉමන්ත' : 'Akindu Imantha'}</div>
        <div className="nav-links">
          <a
            href="#console"
            className="nav-terminal-link"
            onClick={(event) => handleSectionClick(event, 'nav_click', 'Terminal')}
          >
            <Terminal size={14} aria-hidden="true" />
            {ui.terminal ?? 'Terminal'}
          </a>
          <button
            type="button"
            className="nav-toggle nav-toggle--icon"
            onClick={onGuideOpen}
            aria-label="Open portfolio guide"
            title="Guide"
          >
            <HelpCircle size={16} />
          </button>
          <a
            href="#analytics"
            className="nav-icon-link"
            aria-label="Open analytics dashboard"
            title="Analytics"
          >
            <BarChart3 size={16} />
          </a>
          <div className="nav-language-switch" role="group" aria-label="Choose language">
            <Globe2 className="nav-language-icon" size={16} aria-hidden="true" />
            <button
              type="button"
              className={`nav-language-option${language === 'en' ? ' is-active' : ''}`}
              onClick={() => onLanguageToggle('en')}
              aria-pressed={language === 'en'}
              title="Switch to English"
            >
              EN
            </button>
            <button
              type="button"
              className={`nav-language-option${language === 'si' ? ' is-active' : ''}`}
              onClick={() => onLanguageToggle('si')}
              aria-pressed={language === 'si'}
              title="Switch to Sinhala"
            >
              සිං
            </button>
          </div>
          <button
            type="button"
            className="nav-toggle nav-toggle--icon"
            onClick={onThemeToggle}
            aria-label={ui.themeToggleLabel ?? 'Toggle theme'}
          >
            <ThemeIcon size={16} />
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </motion.nav>

      <motion.div
        className="hero-grid"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <div className="hero-copy">
          <motion.p variants={fadeInUp} className="eyebrow">
            {hero.eyebrow}
          </motion.p>
          <motion.div variants={fadeInUp} className="availability-badge">
            <span className="availability-dot" aria-hidden="true" />
            {hero.availabilityLabel ?? 'Available for internship / freelance work'}
          </motion.div>
          <motion.h1 variants={fadeInUp}>{hero.name}</motion.h1>
          <motion.p variants={fadeInUp} className="intro">
            {hero.intro}
          </motion.p>

          <motion.div variants={fadeInUp} className="hero-meta">
            {hero.meta.map((item, index) => {
              const Icon = [MapPin, Phone, Mail][index] ?? MapPin;
              const href = index === 1
                ? `tel:${item.replace(/[^+\d]/g, '')}`
                : index === 2
                  ? `mailto:${item}`
                  : undefined;
              const content = <><Icon size={16} aria-hidden="true" /><span>{item}</span></>;

              return href ? (
                <a key={item} className="hero-meta-item" href={href}>
                  {content}
                </a>
              ) : (
                <span key={item} className="hero-meta-item">
                  {content}
                </span>
              );
            })}
          </motion.div>

          <motion.div variants={fadeInUp} className="hero-actions" data-tour="hero-actions">
            <a
              href={hero.primaryAction.href}
              className="primary-button"
              onClick={(event) => handleSectionClick(event, 'hero_action_click', hero.primaryAction.label)}
            >
              {hero.primaryAction.label}
            </a>
            <a
              href={hero.secondaryAction.href}
              download
              className="secondary-button"
              onClick={() => trackEvent('cv_download', { label: hero.secondaryAction.href })}
            >
              {hero.secondaryAction.label}
            </a>
            {hero.tertiaryAction ? (
              <a
                href={hero.tertiaryAction.href}
                className="secondary-button icon-button-link"
                target={hero.tertiaryAction.external ? '_blank' : undefined}
                rel={hero.tertiaryAction.external ? 'noreferrer' : undefined}
                onClick={(event) => handleSectionClick(event, 'hero_action_click', hero.tertiaryAction.label)}
              >
                <Mail size={18} />
                <span>{hero.tertiaryAction.label}</span>
              </a>
            ) : null}
          </motion.div>

          {children}
          <motion.div variants={fadeInUp} className="hero-github-panel">
            <GitHubContributions
              data={content.githubActivity}
              ui={content.ui}
              className="github-card--hero"
              language={language}
            />
          </motion.div>
        </div>

        <motion.div variants={fadeInUp} className="hero-card profile-card">
          <div
            className={`profile-image-container${isProfileImageLoaded ? ' is-loaded' : ''}`}
            style={{ '--profile-reflection-image': `url(${hero.profileImage})` }}
          >
            <div className="profile-art-backdrop" aria-hidden="true"></div>
            <img
              src={hero.profileImage}
              alt={hero.profileImageAlt}
              className="profile-image"
              width="720"
              height="720"
              decoding="async"
              fetchPriority="high"
              onLoad={() => setIsProfileImageLoaded(true)}
              onError={() => setIsProfileImageLoaded(true)}
            />
            <div className="profile-dots"></div>
            <div className="profile-glow"></div>
            <div className="profile-code-badge" aria-hidden="true"><Code2 size={30} strokeWidth={2.4} /></div>
            <p className="profile-build-note">Let’s build<br />something useful.</p>
          </div>
          <div className="profile-card-content">
            <div className="card-label">{hero.profileLabel}</div>
            <h3>{hero.profileTitle}</h3>
            <p>{hero.profileText}</p>

            <ul>
              {areas.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </motion.div>
      </motion.div>
      <PortfolioImageBar data={content.imageBar} />
    </header>
  );
}
