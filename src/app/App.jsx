import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Home } from 'lucide-react';
import Hero from '../features/hero/Hero';
import PortfolioGuide from '../features/guide/PortfolioGuide';
import ScrollHint from '../features/scroll/ScrollHint';
import TerminalConsole from '../features/console/TerminalConsole';
import { portfolioContent } from '../data/portfolioData';
import { startTimeOnPageTracking, trackPageView } from '../utils/analytics';
import { shouldUseLitePerformanceMode } from '../utils/performance';
import { fetchStoredMoments } from '../utils/moments';
import AIIntro, { INTRO_DURATION } from '../features/intro/AIIntro';
import SiteFooter from '../features/footer/SiteFooter';

const AnalyticsPage = lazy(() => import('../pages/analytics/AnalyticsPage'));
const GradeAdminPage = lazy(() => import('../pages/grade-admin/GradeAdminPage'));
const GradesPage = lazy(() => import('../pages/grades/GradesPage'));
const INTRO_SESSION_KEY = 'portfolio-intro-played';

function shouldShowIntro() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true';
  } catch {
    return true;
  }
}

function getStoredTheme() {
  const storedTheme = localStorage.getItem('portfolio-theme');
  return storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'dark';
}

function PageLoading() {
  return <main className="page-loading" aria-live="polite">Loading...</main>;
}

function DesktopSidebar({ tabs, activeTab, currentHash, onTabChange, onHome }) {
  const goHome = () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    onHome();
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const isHomeActive = !currentHash || currentHash === '#top';

  return (
    <aside className="desktop-sidebar" aria-label="Portfolio navigation">
      <a className="desktop-sidebar-brand" href="#top" onClick={goHome}>
        <span className="desktop-sidebar-mark" aria-hidden="true">AI</span>
        <span>Akindu<br />Imantha</span>
      </a>
      <nav className="desktop-sidebar-nav" aria-label="Portfolio sections">
        <button
          type="button"
          className={`desktop-sidebar-link${isHomeActive ? ' is-active' : ''}`}
          aria-current={isHomeActive ? 'page' : undefined}
          onClick={goHome}
        >
          <Home size={17} aria-hidden="true" />
          <span>Home</span>
        </button>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`desktop-sidebar-link${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                onTabChange(tab.id);
                requestAnimationFrame(() => document.getElementById('console')?.scrollIntoView({
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                  block: 'start',
                }));
              }}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="desktop-sidebar-footer">Akindu Imantha <span>Portfolio</span></div>
    </aside>
  );
}

const guidePromptCopy = {
  en: {
    title: 'Need a quick guide?',
    text: 'A short walkthrough can show the main sections. You can skip it and browse normally.',
    start: 'Start guide',
    dismiss: 'No thanks',
  },
  si: {
    title: 'ඉක්මන් මාර්ගෝපදේශයක් අවශ්‍යද?',
    text: 'ප්‍රධාන කොටස් කෙටියෙන් හඳුන්වා දෙන්නම්. කැමති නම් මෙය මඟහැර සාමාන්‍ය ලෙස බලන්න.',
    start: 'මාර්ගෝපදේශය අරඹන්න',
    dismiss: 'දැන් එපා',
  },
};

function App() {
  const [language, setLanguage] = useState(() => localStorage.getItem('portfolio-language') ?? 'en');
  const [theme, setTheme] = useState(getStoredTheme);
  const [litePerformanceMode] = useState(() => {
    const enabled = shouldUseLitePerformanceMode();

    // Apply this before the first child paints. Waiting for an effect lets the
    // expensive intro/background animations run for an initial frame on phones.
    document.documentElement.dataset.performance = enabled ? 'lite' : 'full';
    return enabled;
  });
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const [currentHash, setCurrentHash] = useState(() => window.location.hash);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [showGuidePrompt, setShowGuidePrompt] = useState(
    () => localStorage.getItem('portfolio-guide-seen') !== 'true',
  );
  const getTabFromHash = (hash = window.location.hash) => {
    const tabId = hash.replace(/^#/, '');
    return ['about', 'education', 'skills', 'projects', 'experience', 'contact'].includes(tabId)
      ? tabId
      : hash.startsWith('#grades')
        ? 'education'
        : 'about';
  };
  const [activeTab, setActiveTab] = useState(() => getTabFromHash());
  const [storedImageBar, setStoredImageBar] = useState(null);

  const content = useMemo(() => {
    const baseContent = portfolioContent[language] ?? portfolioContent.en;
    return storedImageBar ? { ...baseContent, imageBar: storedImageBar } : baseContent;
  }, [language, storedImageBar]);
  const isGradesPage = currentHash.startsWith('#grades');
  const isAnalyticsPage = currentHash.startsWith('#analytics');
  const isGradeAdminPage = currentHash.startsWith('#grade-admin');
  const activeGradeId = currentHash.startsWith('#grades-') ? currentHash.slice('#grades-'.length) : '';

  const completeIntro = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // The intro still closes when storage is unavailable.
    }
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if (!showIntro) return undefined;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // The timed fallback still reveals the page if session storage is disabled.
    }
    const introTimer = window.setTimeout(completeIntro, INTRO_DURATION + 400);
    return () => window.clearTimeout(introTimer);
  }, [completeIntro, showIntro]);

  useEffect(() => {
    let idleTimer = 0;
    const markScrolling = () => {
      document.documentElement.classList.add('is-scrolling');
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        document.documentElement.classList.remove('is-scrolling');
      }, 160);
    };

    window.addEventListener('scroll', markScrolling, { passive: true });
    return () => {
      window.removeEventListener('scroll', markScrolling);
      window.clearTimeout(idleTimer);
      document.documentElement.classList.remove('is-scrolling');
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.performance = litePerformanceMode ? 'lite' : 'full';
  }, [litePerformanceMode]);

  useEffect(() => {
    document.documentElement.lang = language === 'si' ? 'si' : 'en';
    document.title = language === 'si'
      ? 'අකිඳු ඉමන්ත | Software Engineer & Web Developer'
      : 'Akindu Imantha | Software Engineer & Web Developer';
    localStorage.setItem('portfolio-language', language);
  }, [language]);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      setActiveTab(getTabFromHash(hash));
      setCurrentHash(hash);
    };

    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    trackPageView(window.location.pathname + currentHash);
  }, [currentHash]);

  useEffect(() => {
    fetchStoredMoments()
      .then((data) => setStoredImageBar(data.imageBar ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => startTimeOnPageTracking(), []);

  useEffect(() => {
    if (currentHash === '#console') {
      requestAnimationFrame(() => {
        const consoleElement = document.getElementById('console');
        if (consoleElement) {
          consoleElement.scrollIntoView({ behavior: 'auto', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      });
    }
  }, [currentHash]);

  const toggleLanguage = (nextLanguage) => {
    if (nextLanguage === 'en' || nextLanguage === 'si') {
      setLanguage(nextLanguage);
      return;
    }

    setLanguage((currentLanguage) => (currentLanguage === 'en' ? 'si' : 'en'));
  };

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  const closeGuide = () => {
    localStorage.setItem('portfolio-guide-seen', 'true');
    setIsGuideOpen(false);
    setShowGuidePrompt(false);
  };

  const startGuide = () => {
    setShowGuidePrompt(false);
    setIsGuideOpen(true);
  };

  const dismissGuidePrompt = () => {
    localStorage.setItem('portfolio-guide-seen', 'true');
    setShowGuidePrompt(false);
  };

  const handleTabChange = (tabId) => {
    if (!['about', 'education', 'skills', 'projects', 'experience', 'contact'].includes(tabId)) return;

    setActiveTab(tabId);
    if (window.location.hash !== `#${tabId}`) {
      window.history.replaceState(null, '', `#${tabId}`);
      setCurrentHash(`#${tabId}`);
    }
  };

  const guidePrompt = guidePromptCopy[language] ?? guidePromptCopy.en;
  const pageShellClass = `page-shell${language === 'si' ? ' page-shell--sinhala' : ''}${!isGradesPage && !isAnalyticsPage && !isGradeAdminPage ? ' page-shell--dashboard' : ''}`;

  return (
    <MotionConfig reducedMotion="user">
    <div id="top" className={pageShellClass}>
      <AnimatePresence>
        {showIntro ? (
          <AIIntro
            onComplete={completeIntro}
            litePerformanceMode={litePerformanceMode}
            language={language}
          />
        ) : null}
      </AnimatePresence>
      {isGradeAdminPage ? (
        <Suspense fallback={<PageLoading />}>
          <GradeAdminPage />
        </Suspense>
      ) : isAnalyticsPage ? (
        <Suspense fallback={<PageLoading />}>
          <AnalyticsPage />
        </Suspense>
      ) : isGradesPage ? (
        <Suspense fallback={<PageLoading />}>
          <GradesPage content={content} activeGradeId={activeGradeId} />
        </Suspense>
      ) : (
        <>
          <DesktopSidebar
            tabs={content.tabs}
            activeTab={activeTab}
            currentHash={currentHash}
            onTabChange={handleTabChange}
            onHome={() => setCurrentHash('')}
          />
          <Hero
            content={content}
            language={language}
            theme={theme}
            onLanguageToggle={toggleLanguage}
            onThemeToggle={toggleTheme}
            litePerformanceMode={litePerformanceMode}
            onGuideOpen={() => setIsGuideOpen(true)}
          />
          <TerminalConsole
            content={content}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />
          <SiteFooter language={language} />
          <ScrollHint label={content.ui.scrollHint} />
          <AnimatePresence>
            {showGuidePrompt && !isGuideOpen ? (
              <motion.aside
                className="guide-prompt"
                aria-labelledby="guide-prompt-title"
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              >
                <div>
                  <h2 id="guide-prompt-title">{guidePrompt.title}</h2>
                  <p>{guidePrompt.text}</p>
                </div>
                <div className="guide-prompt-actions">
                  <button type="button" className="secondary-button guide-prompt-action" onClick={dismissGuidePrompt}>
                    {guidePrompt.dismiss}
                  </button>
                  <button type="button" className="primary-button guide-prompt-action" onClick={startGuide}>
                    {guidePrompt.start}
                  </button>
                </div>
              </motion.aside>
            ) : null}
          </AnimatePresence>
          <PortfolioGuide
            isOpen={isGuideOpen}
            language={language}
            onClose={closeGuide}
            onTabChange={handleTabChange}
          />
        </>
      )}
    </div>
    </MotionConfig>
  );
}

export default App;
