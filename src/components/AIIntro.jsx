import { useEffect } from 'react';
import { motion } from 'framer-motion';
import './AIIntro.css';

export const INTRO_DURATION = 3200;

export default function AIIntro({ onComplete, litePerformanceMode = false, language = 'en' }) {
  const isSinhala = language === 'si';
  const displayName = isSinhala ? 'අකිඳු ඉමන්ත' : 'Akindu Imantha';

  useEffect(() => {
    const skipOnEscape = (event) => {
      if (event.key === 'Escape') onComplete();
    };
    window.addEventListener('keydown', skipOnEscape);
    return () => window.removeEventListener('keydown', skipOnEscape);
  }, [onComplete]);

  return (
    <motion.section
      className={`ai-intro${litePerformanceMode ? ' ai-intro--lite' : ''}`}
      style={{ '--ai-intro-duration': `${INTRO_DURATION}ms` }}
      role="dialog"
      aria-modal="true"
      aria-label={`${displayName} portfolio introduction`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className="ai-intro-glow" aria-hidden="true" />
      <button className="ai-intro-skip" type="button" onClick={onComplete}>
        {isSinhala ? 'මඟ හරින්න' : 'Skip'}
      </button>
      <div className="ai-intro-sequence" aria-hidden="true">
        <span className="ai-intro-logo">AI</span>
        <span className="ai-intro-name">{displayName}</span>
      </div>
    </motion.section>
  );
}
