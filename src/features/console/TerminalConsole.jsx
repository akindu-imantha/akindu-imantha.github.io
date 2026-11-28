import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import {
  certifications,
  contactLinks,
  experience,
  portfolioContent,
  projects,
  tabs,
  technicalSkills,
  tools,
} from '../../data/portfolioData';
import ConsoleSidebar from './ConsoleSidebar';
import { terminalScale } from './motionVariants';

const tabComponents = {
  about: lazy(() => import('./tabs/AboutTab')),
  education: lazy(() => import('./tabs/EducationTab')),
  skills: lazy(() => import('./tabs/SkillsTab')),
  projects: lazy(() => import('./tabs/ProjectsTab')),
  experience: lazy(() => import('./tabs/ExperienceTab')),
  contact: lazy(() => import('./tabs/ContactTab')),
};

const SearchResults = lazy(() => import('./SearchResults'));

function ConsoleLoading() {
  return <div className="console-loading" aria-live="polite">Loading...</div>;
}

export default function TerminalConsole({ content = portfolioContent.en, activeTab = 'about', onTabChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const [edgeFeedback, setEdgeFeedback] = useState('');
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [showMobileTabbar, setShowMobileTabbar] = useState(false);
  const touchStartRef = useRef(null);
  const mobileTabbarRef = useRef(null);
  const edgeFeedbackTimerRef = useRef(null);

  const ActiveTab = tabComponents[activeTab] ?? tabComponents.about;
  const data = {
    certifications: content.certifications ?? certifications,
    contactLinks: content.contactLinks ?? contactLinks,
    experience: content.experience ?? experience,
    projects: content.projects ?? projects,
    tabs: content.tabs ?? tabs,
    technicalSkills: content.technicalSkills ?? technicalSkills,
    tools: content.tools ?? tools,
    creativeProfile: content.creativeProfile,
    githubActivity: content.githubActivity,
    education: content.education,
    academicGrades: content.academicGrades,
    aboutCards: content.aboutCards,
    sections: content.sections,
    ui: content.ui,
  };
  const activeTabIndex = Math.max(0, data.tabs.findIndex((tab) => tab.id === activeTab));

  useEffect(() => {
    let frame = 0;
    let previousVisibility = false;
    const updateScrollToTopVisibility = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const consoleElement = document.getElementById('console');
        const shouldShow = Boolean(consoleElement && consoleElement.getBoundingClientRect().top < -180);
        if (shouldShow !== previousVisibility) {
          previousVisibility = shouldShow;
          setShowScrollToTop(shouldShow);
        }
      });
    };

    updateScrollToTopVisibility();
    window.addEventListener('scroll', updateScrollToTopVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollToTopVisibility);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const consoleElement = document.getElementById('console');
    if (!consoleElement) return undefined;
    const footerElement = document.querySelector('.site-footer');
    const terminalElement = consoleElement.querySelector('.interactive-console');
    if (!footerElement || !terminalElement) return undefined;

    let frame = 0;
    let previousScrollY = window.scrollY;
    let scrollDirection = 0;
    let previousVisibility = false;

    const updateMobileTabbar = () => {
      frame = 0;
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - previousScrollY;
      if (Math.abs(scrollDelta) > 4) {
        scrollDirection = Math.sign(scrollDelta);
        previousScrollY = currentScrollY;
      }

      const terminalBottom = terminalElement.getBoundingClientRect().bottom;
      const footerTop = footerElement.getBoundingClientRect().top;
      const tabbarHeight = mobileTabbarRef.current?.getBoundingClientRect().height ?? 0;
      const gap = footerTop - terminalBottom;
      const fitsGap = gap >= tabbarHeight;
      const gapIsOnScreen = terminalBottom >= 0 && footerTop <= window.innerHeight;
      const shouldShow = fitsGap && gapIsOnScreen && scrollDirection > 0;

      if (fitsGap && mobileTabbarRef.current) {
        const top = terminalBottom + Math.max(0, (gap - tabbarHeight) / 2);
        mobileTabbarRef.current.style.top = `${top}px`;
        mobileTabbarRef.current.style.bottom = 'auto';
      }
      if (shouldShow !== previousVisibility) {
        previousVisibility = shouldShow;
        setShowMobileTabbar(shouldShow);
      }
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateMobileTabbar);
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    updateMobileTabbar();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(edgeFeedbackTimerRef.current), []);

  const showEdgeFeedback = (message) => {
    setEdgeFeedback(message);
    window.clearTimeout(edgeFeedbackTimerRef.current);
    edgeFeedbackTimerRef.current = window.setTimeout(() => setEdgeFeedback(''), 1300);
  };

  const scrollCurrentTabToTop = () => {
    const consoleElement = document.getElementById('console');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    consoleElement?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const handleMobileTabChange = (tabId) => {
    onTabChange?.(tabId);
    setSearchQuery('');
    requestAnimationFrame(scrollCurrentTabToTop);
  };

  const handleTouchStart = (event) => {
    if (
      event.touches.length !== 1
      || event.target.closest?.('input, textarea, select, button, a, [data-swipe-ignore]')
    ) {
      touchStartRef.current = null;
      return;
    }

    const [touch] = event.touches;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    const touchStart = touchStartRef.current;
    touchStartRef.current = null;

    if (!touchStart || event.changedTouches.length !== 1) return;

    const [touch] = event.changedTouches;
    const distanceX = touch.clientX - touchStart.x;
    const distanceY = touch.clientY - touchStart.y;
    const isHorizontalSwipe = Math.abs(distanceX) >= 56 && Math.abs(distanceX) > Math.abs(distanceY) * 1.25;

    if (!isHorizontalSwipe) return;

    const direction = distanceX < 0 ? 1 : -1;
    const nextTab = data.tabs[activeTabIndex + direction];

    if (!nextTab) {
      setShowSwipeHint(false);
      showEdgeFeedback(
        direction > 0
          ? data.ui?.lastSectionMessage ?? 'You are on the last section'
          : data.ui?.firstSectionMessage ?? 'You are on the first section',
      );
      return;
    }

    onTabChange?.(nextTab.id);
    setSearchQuery('');
    setShowSwipeHint(false);
  };

  return (
    <main id="console" className="console-wrapper">
      <motion.div
        className="interactive-console" data-tour="terminal"
        variants={terminalScale}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
      >
        <div className="console-header">
          <div className="console-dots">
            <motion.span whileHover={{ scale: 1.2 }} className="dot red"></motion.span>
            <motion.span whileHover={{ scale: 1.2 }} className="dot yellow"></motion.span>
            <motion.span whileHover={{ scale: 1.2 }} className="dot green"></motion.span>
          </div>
          <div className="console-title">
            <span className="terminal-user">guest</span>@<span className="terminal-host">akindu-portfolio</span>:{' '}
            <span className="terminal-path">~</span>
          </div>
        </div>

        <div className="console-body">
          <ConsoleSidebar
            activeTab={activeTab}
            onTabChange={(tabId) => {
              onTabChange?.(tabId);
              setSearchQuery('');
            }}
            onSearchChange={setSearchQuery}
            searchQuery={searchQuery}
            tabs={data.tabs}
            ui={data.ui}
          />

          <div
            className="console-content-area"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="scanlines"></div>
            <div className="mobile-tab-progress" aria-live="polite">
              <span>{activeTabIndex + 1} / {data.tabs.length}</span>
              <strong>{data.tabs[activeTabIndex]?.label}</strong>
            </div>
            <div
              className={`swipe-navigation-hint ${showSwipeHint ? '' : 'is-dismissed'}`}
              aria-hidden="true"
            >
              <ChevronLeft size={16} />
              <span>{data.ui?.swipeNavigationHint ?? 'Swipe left or right to browse sections'}</span>
              <ChevronRight size={16} />
            </div>
            <div className={`swipe-edge-feedback ${edgeFeedback ? 'is-visible' : ''}`} aria-live="polite">
              {edgeFeedback}
            </div>
            <Suspense fallback={<ConsoleLoading />}>
              <AnimatePresence mode="wait">
                {searchQuery.trim() ? (
                  <SearchResults searchQuery={searchQuery} data={data} />
                ) : (
                  <ActiveTab data={data} />
                )}
              </AnimatePresence>
            </Suspense>
          </div>
        </div>

      </motion.div>
      {createPortal(
        <nav
          ref={mobileTabbarRef}
          className={`mobile-tabbar ${showMobileTabbar ? 'is-visible' : ''}`}
          aria-label={data.ui?.mobileNavigationLabel ?? 'Portfolio sections'}
          aria-hidden={!showMobileTabbar}
        >
          <div className="mobile-tabbar-list">
            {data.tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id && !searchQuery;

              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`mobile-tabbar-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleMobileTabChange(tab.id)}
                  aria-label={tab.label}
                  aria-current={isActive ? 'page' : undefined}
                  disabled={!showMobileTabbar}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>,
        document.body,
      )}
      <button
        type="button"
        className={`mobile-scroll-to-top ${showScrollToTop ? 'is-visible' : ''}`}
        onClick={scrollCurrentTabToTop}
        aria-label={data.ui?.scrollToTopLabel ?? 'Scroll to the top of this section'}
      >
        <ChevronUp size={20} aria-hidden="true" />
      </button>
    </main>
  );
}
