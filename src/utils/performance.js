export function shouldUseLitePerformanceMode() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const params = new URLSearchParams(window.location.search);
  let storedMode = null;
  try {
    storedMode = window.localStorage.getItem('portfolio-performance');
  } catch {
    // Performance detection still works without persistent browser storage.
  }
  const forcedMode = params.get('performance') ?? storedMode;

  if (forcedMode === 'full') return false;
  if (forcedMode === 'lite') return true;

  const hasReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const isSlowConnection = Boolean(
    connection?.saveData
      || ['slow-2g', '2g'].includes(connection?.effectiveType),
  );
  const hasLimitedMemory = Number.isFinite(navigator.deviceMemory) && navigator.deviceMemory <= 4;
  const hasLimitedCpu = Number.isFinite(navigator.hardwareConcurrency) && navigator.hardwareConcurrency <= 4;

  // Use lite effects only when the browser reports a constrained device or
  // connection. Screen size and touch input alone do not imply low performance.
  return Boolean(
    hasReducedMotion
      || isSlowConnection
      || isTouchFirst
      || isCompactViewport
      || hasLimitedMemory
      || hasLimitedCpu,
  );
}
