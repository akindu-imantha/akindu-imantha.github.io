import { ChevronRight, Search } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';

export default function ConsoleSidebar({
  activeTab,
  onTabChange,
  onSearchChange,
  searchQuery,
  tabs,
  ui = {},
}) {
  const listRef = useRef(null);
  const mobileTabbarRef = useRef(null);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const [showMobileTabbar, setShowMobileTabbar] = useState(false);
  const activeTabData = tabs.find((tab) => tab.id === activeTab);
  const scrollConsoleIntoView = () => {
    const consoleElement = document.getElementById('console');

    if (!consoleElement) {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    consoleElement.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleMobileTabChange = (tabId) => {
    onTabChange(tabId);
    onSearchChange('');
    requestAnimationFrame(scrollConsoleIntoView);
  };

  useEffect(() => {
    const listElement = listRef.current;

    if (!listElement) {
      return undefined;
    }

    const updateScrollHint = () => {
      const hasOverflow = listElement.scrollWidth - listElement.clientWidth > 8;
      const canScrollMore =
        listElement.scrollLeft + listElement.clientWidth < listElement.scrollWidth - 8;

      setShowScrollHint(hasOverflow && canScrollMore);
    };

    updateScrollHint();
    listElement.addEventListener('scroll', updateScrollHint, { passive: true });
    window.addEventListener('resize', updateScrollHint);

    return () => {
      listElement.removeEventListener('scroll', updateScrollHint);
      window.removeEventListener('resize', updateScrollHint);
    };
  }, [tabs.length]);

  useEffect(() => {
    const consoleElement = document.getElementById('console');
    const footerElement = document.querySelector('.site-footer');
    if (!consoleElement || !footerElement) return undefined;

    let hasReachedConsole = false;
    let frame = 0;
    let previousVisibility = false;
    let previousScrollY = window.scrollY;
    let scrollDirection = 0;
    const visualViewport = window.visualViewport;
    const updatePosition = () => {
      frame = 0;
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - previousScrollY;
      if (Math.abs(scrollDelta) > 6) {
        scrollDirection = Math.sign(scrollDelta);
        previousScrollY = currentScrollY;
      }
      const consoleRect = consoleElement.getBoundingClientRect();
      const footerRect = footerElement.getBoundingClientRect();
      const visibleViewportHeight = visualViewport?.height ?? window.innerHeight;
      const visibleViewportTop = visualViewport?.offsetTop ?? 0;
      if (consoleRect.top - visibleViewportTop < visibleViewportHeight * 0.75) hasReachedConsole = true;

      const footerTopInVisibleViewport = footerRect.top - visibleViewportTop;
      const footerLift = Math.max(0, visibleViewportHeight - footerTopInVisibleViewport);
      const isInConsoleRange = hasReachedConsole && footerTopInVisibleViewport > -100;
      const shouldShow = isInConsoleRange && scrollDirection >= 0;
      if (shouldShow !== previousVisibility) {
        previousVisibility = shouldShow;
        setShowMobileTabbar(shouldShow);
      }
      mobileTabbarRef.current?.style.setProperty('--mobile-tabbar-lift', `${footerLift}px`);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updatePosition);
    };

    updatePosition();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    visualViewport?.addEventListener('resize', scheduleUpdate);
    visualViewport?.addEventListener('scroll', scheduleUpdate);
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      visualViewport?.removeEventListener('resize', scheduleUpdate);
      visualViewport?.removeEventListener('scroll', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="console-sidebar" data-tour="sidebar">
        <div className="search-bar-container" data-tour="search">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            id="console-search"
            name="search"
            className="console-search"
            placeholder={ui.searchPlaceholder ?? "grep -i 'search...'"}
            aria-label={ui.searchLabel ?? 'Search portfolio content'}
            inputMode="search"
            enterKeyHint="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>

        <div className="mobile-console-meta">
          <span className="mobile-console-kicker">{ui.nowViewing ?? 'Now viewing'}</span>
          <strong>{searchQuery.trim() ? ui.searchResults ?? 'Search results' : activeTabData?.label ?? 'About'}</strong>
        </div>

        <div className="cmd-list-shell">
          <div ref={listRef} className="cmd-list">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  className={`cmd-btn ${activeTab === tab.id && !searchQuery ? 'active' : ''}`}
                  onClick={() => onTabChange(tab.id)}
                >
                  <Icon size={16} />
                  <span className="cmd-command">{tab.command}</span>
                  <span className="cmd-label">{tab.label}</span>
                  <ChevronRight size={14} className="cmd-arrow" />
                </button>
              );
            })}
          </div>

          <div
            className={`cmd-scroll-hint ${showScrollHint ? '' : 'is-hidden'}`}
            aria-hidden="true"
          >
            <span>{ui.more ?? 'More'}</span>
            <ChevronRight size={14} />
          </div>
        </div>
      </div>

      {createPortal(<nav
        ref={mobileTabbarRef}
        className={`mobile-tabbar ${showMobileTabbar ? 'is-visible' : ''}`}
        aria-label={ui.mobileNavigationLabel ?? 'Portfolio sections'}
        aria-hidden={!showMobileTabbar}
        style={{ '--mobile-tabbar-lift': '0px' }}
      >
        <div className="mobile-tabbar-list">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                className={`mobile-tabbar-btn ${activeTab === tab.id && !searchQuery ? 'active' : ''}`}
                onClick={() => handleMobileTabChange(tab.id)}
                aria-label={tab.label}
                aria-current={activeTab === tab.id && !searchQuery ? 'page' : undefined}
                disabled={!showMobileTabbar}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>, document.body)}
    </>
  );
}
