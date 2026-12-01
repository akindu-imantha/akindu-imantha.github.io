import { ChevronRight, Home, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function ConsoleSidebar({
  activeTab,
  onTabChange,
  onSearchChange,
  searchQuery,
  tabs,
  onHome,
  ui = {},
}) {
  const listRef = useRef(null);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const activeTabData = tabs.find((tab) => tab.id === activeTab);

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

  return (
    <>
      <div className="console-sidebar" data-tour="sidebar">
        <div className="console-sidebar-brand">
          <span className="console-sidebar-mark" aria-hidden="true">AI</span>
          <span>Akindu<br />Imantha</span>
        </div>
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
            <button
              type="button"
              className="cmd-btn cmd-btn-home"
              onClick={onHome}
            >
              <Home size={16} aria-hidden="true" />
              <span className="cmd-label">{ui.home ?? 'Home'}</span>
              <ChevronRight size={14} className="cmd-arrow" aria-hidden="true" />
            </button>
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
        <div className="console-sidebar-footer">Akindu Imantha <span>Portfolio</span></div>
      </div>

    </>
  );
}
