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
  const isTouchFirst = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const isCompactViewport = window.matchMedia?.('(max-width: 900px)').matches ?? false;
  const hasLimitedMemory = Number.isFinite(navigator.deviceMemory) && navigator.deviceMemory <= 4;
  const hasLimitedCpu = Number.isFinite(navigator.hardwareConcurrency) && navigator.hardwareConcurrency <= 4;

  // Keep touch and compact layouts responsive by avoiding continuous blur,
  // shadow, and live activity refresh work on the devices that need it most.
  return Boolean(
    hasReducedMotion
      || isSlowConnection
      || isTouchFirst
      || isCompactViewport
      || hasLimitedMemory
      || hasLimitedCpu,
  );
}
