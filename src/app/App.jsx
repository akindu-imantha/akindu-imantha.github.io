import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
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
  if (readLocalStorage('portfolio-animations') === 'off') return false;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true';
  } catch {
    return true;
  }
}

function readLocalStorage(key, fallback = null) {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocalStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The app remains usable when browser storage is unavailable.
  }
}

function getStoredTheme() {
  const storedTheme = readLocalStorage('portfolio-theme');
  return storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'dark';
}

function getStoredAnimations() {
  return readLocalStorage('portfolio-animations') !== 'off';
}

function PageLoading() {
  return <main className="page-loading" aria-live="polite">Loading...</main>;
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

// Keep the active Sinhala prompt in UTF-8. The older object above is retained
// only for compatibility with existing source history and is not rendered.
const activeGuidePromptCopy = {
  en: guidePromptCopy.en,
  si: {
    title: 'ඉක්මන් මාර්ගෝපදේශයක් අවශ්‍යද?',
    text: 'ප්‍රධාන කොටස් කෙටියෙන් හඳුන්වා දෙන කෙටි මාර්ගෝපදේශයක් බලන්න. කැමති නම් එය මඟහැර සාමාන්‍ය ලෙස බලන්න.',
    start: 'මාර්ගෝපදේශය අරඹන්න',
    dismiss: 'දැන් එපා',
  },
};

const repairedGuidePromptCopy = {
  en: guidePromptCopy.en,
  si: {
    title: '\u0D89\u0D9A\u0DCA\u0DB8\u0DB1\u0DCA \u0DB8\u0DCF\u0DBB\u0DCA\u0D9C\u0DDD\u0DB4\u0DAF\u0DDA\u0DC1\u0DBA\u0D9A\u0DCA \u0D85\u0DC0\u0DC1\u0DCA\u200D\u0DBA\u0DAF?',
    text: '\u0DB4\u0DCA\u200D\u0DBB\u0DB0\u0DCF\u0DB1 \u0D9A\u0DDC\u0DA7\u0DC3\u0DCA \u0D9A\u0DD9\u0DA7\u0DD2\u0DBA\u0DD9\u0DB1\u0DCA \u0DC4\u0DB3\u0DD4\u0DB1\u0DCA\u0DC0\u0DCF \u0DAF\u0DD9\u0DB1 \u0D9A\u0DD9\u0DA7\u0DD2 \u0DB8\u0DCF\u0DBB\u0DCA\u0D9C\u0DDD\u0DB4\u0DAF\u0DDA\u0DC1\u0DBA\u0D9A\u0DCA \u0DB6\u0DBD\u0DB1\u0DCA\u0DB1. \u0D9A\u0DD0\u0DB8\u0DAD\u0DD2 \u0DB1\u0DB8\u0DCA \u0D91\u0DBA \u0DB8\u0D9F\u0DC4\u0DD0\u0DBB \u0DC3\u0DCF\u0DB8\u0DCF\u0DB1\u0DCA\u200D\u0DBA \u0DBD\u0DD9\u0DC3 \u0DB6\u0DBD\u0DB1\u0DCA\u0DB1.',
    start: '\u0DB8\u0DCF\u0DBB\u0DCA\u0D9C\u0DDD\u0DB4\u0DAF\u0DDA\u0DC1\u0DBA \u0D85\u0DBB\u0DB9\u0DB1\u0DCA\u0DB1',
    dismiss: '\u0DAF\u0DD0\u0DB1\u0DCA \u0D91\u0DB4\u0DCF',
  },
};

function App() {
  const [language, setLanguage] = useState(() => readLocalStorage('portfolio-language', 'en'));
  const [theme, setTheme] = useState(getStoredTheme);
  const [animationsEnabled, setAnimationsEnabled] = useState(getStoredAnimations);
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
    () => readLocalStorage('portfolio-guide-seen') !== 'true',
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
    writeLocalStorage('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.performance = litePerformanceMode ? 'lite' : 'full';
  }, [litePerformanceMode]);

  useEffect(() => {
    document.documentElement.dataset.motion = animationsEnabled ? 'on' : 'off';
    writeLocalStorage('portfolio-animations', animationsEnabled ? 'on' : 'off');
  }, [animationsEnabled]);

  useEffect(() => {
    document.documentElement.lang = language === 'si' ? 'si' : 'en';
    document.title = language === 'si'
      ? 'අකිඳු ඉමන්ත | Software Engineer & Web Developer'
      : 'Akindu Imantha | Software Engineer & Web Developer';
    writeLocalStorage('portfolio-language', language);
  }, [language]);

  useEffect(() => {
    document.title = language === 'si'
      ? 'අකිඳු ඉමන්ත | Software Engineer & Web Developer'
      : 'Akindu Imantha | Software Engineer & Web Developer';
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
    writeLocalStorage('portfolio-guide-seen', 'true');
    setIsGuideOpen(false);
    setShowGuidePrompt(false);
  };

  const startGuide = () => {
    setShowGuidePrompt(false);
    setIsGuideOpen(true);
  };

  const dismissGuidePrompt = () => {
    writeLocalStorage('portfolio-guide-seen', 'true');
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

  const guidePrompt = activeGuidePromptCopy[language] ?? activeGuidePromptCopy.en;
  const pageShellClass = `page-shell${language === 'si' ? ' page-shell--sinhala' : ''}`;

  return (
    <MotionConfig reducedMotion={animationsEnabled ? 'user' : 'always'}>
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
          <Hero
            content={content}
            language={language}
            theme={theme}
            animationsEnabled={animationsEnabled}
            onLanguageToggle={toggleLanguage}
            onThemeToggle={toggleTheme}
            onAnimationsToggle={() => setAnimationsEnabled((enabled) => !enabled)}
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
