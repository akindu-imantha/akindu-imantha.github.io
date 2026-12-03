import { useEffect } from 'react';
import { motion } from 'framer-motion';
import './AIIntro.css';

export const INTRO_DURATION = 4200;

const particles = Array.from({ length: 32 }, (_, i) => ({
  x: (i * 37 + 9) % 100,
  y: (i * 61 + 17) % 100,
  delay: `${(i % 9) * -0.2}s`,
  drift: `${(i % 2 ? 1 : -1) * (18 + (i % 5) * 9)}px`,
}));

const circuits = [
  'M720 450H590V356H462V294H322', 'M720 450H570V510H438V574H300',
  'M720 450H642V292H566V220H470', 'M720 450H620V628H526V694H408',
  'M720 450H510V410H380V366H250', 'M720 450H536V490H358V536H216',
  'M720 450H850V356H978V294H1118', 'M720 450H870V510H1002V574H1140',
  'M720 450H798V292H874V220H970', 'M720 450H820V628H914V694H1032',
  'M720 450H930V410H1060V366H1190', 'M720 450H904V490H1082V536H1224',
  'M590 356V270H534V190H482', 'M570 510V610H510V740H460',
  'M850 356V270H906V190H958', 'M870 510V610H930V740H980',
];

function IntroArtwork({ litePerformanceMode }) {
  const visibleParticles = particles.slice(0, litePerformanceMode ? 14 : particles.length);
  const visibleCircuits = circuits.slice(0, litePerformanceMode ? 10 : circuits.length);
  return (
    <svg className="ai-intro-artwork" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="intro-energy" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#58ecff" /><stop offset=".52" stopColor="#5683ff" /><stop offset="1" stopColor="#ed6aff" />
        </linearGradient>
        <linearGradient id="intro-logo" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#f15aff" /><stop offset=".52" stopColor="#9868ff" /><stop offset="1" stopColor="#52edff" />
        </linearGradient>
        <radialGradient id="intro-aura"><stop stopColor="#824aff" stopOpacity=".55" /><stop offset="1" stopColor="#091020" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="ai-intro-energy">
        <path className="ai-energy-glow" d="M-40 448C140 340 205 542 390 438S638 385 740 448 932 526 1070 411 1284 343 1480 443" />
        <path className="ai-energy-line ai-energy-one" d="M-40 448C140 340 205 542 390 438S638 385 740 448 932 526 1070 411 1284 343 1480 443" />
        <path className="ai-energy-line ai-energy-two" d="M-30 490C150 400 226 535 405 462S622 407 750 472 958 512 1094 433 1292 390 1470 462" />
        <path className="ai-energy-line ai-energy-three" d="M-20 412C168 492 230 365 400 425S624 516 760 421 945 369 1092 426 1292 496 1460 408" />
        {visibleParticles.map((p, i) => <circle key={i} className={`ai-intro-particle${i % 4 === 0 ? ' is-purple' : ''}`} cx={`${p.x}%`} cy={`${p.y}%`} r={i % 3 === 0 ? 2.4 : 1.6} style={{ '--particle-delay': p.delay, '--particle-drift': p.drift }} />)}
      </g>
      <g className="ai-intro-circuits">
        {visibleCircuits.map((d, i) => <path key={d} className="ai-circuit-line" style={{ '--circuit-delay': `${(i % 6) * 0.07}s` }} d={d} />)}
        {[[322,294],[300,574],[470,220],[408,694],[250,366],[216,536],[1118,294],[1140,574],[970,220],[1032,694],[1190,366],[1224,536]].slice(0, litePerformanceMode ? 8 : 12).map(([cx,cy], i) => <circle key={i} className="ai-circuit-node" cx={cx} cy={cy} r="3" />)}
      </g>
      <circle className="ai-logo-aura" cx="720" cy="450" r="285" fill="url(#intro-aura)" />
      <g className="ai-intro-logo" fill="none" stroke="url(#intro-logo)" strokeLinecap="round" strokeLinejoin="round">
        <path className="ai-logo-path ai-logo-a" pathLength="100" d="M546 570 667 293 788 570M590 474h154" />
        <path className="ai-logo-path ai-logo-i" pathLength="100" d="M862 390 794 570M886 341h2" />
        <path className="ai-logo-path ai-logo-i-cap" pathLength="100" d="M837 328h58" />
      </g>
    </svg>
  );
}

export default function AIIntro({ onComplete, litePerformanceMode = false, language = 'en' }) {
  const isSinhala = language === 'si';
  const displayName = isSinhala ? 'අකිඳු ඉමන්ත' : 'Akindu Imantha';
  const introDuration = litePerformanceMode ? 1800 : INTRO_DURATION;

  useEffect(() => {
    const skipOnEscape = (event) => { if (event.key === 'Escape') onComplete(); };
    window.addEventListener('keydown', skipOnEscape);
    return () => window.removeEventListener('keydown', skipOnEscape);
  }, [onComplete]);

  return (
    <motion.section
      className={`ai-intro${litePerformanceMode ? ' ai-intro--lite' : ''}`}
      style={{ '--ai-intro-duration': `${introDuration}ms` }}
      role="dialog"
      aria-modal="true"
      aria-label={`${displayName} portfolio introduction`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.36, ease: 'easeInOut' }}
    >
      <div className="ai-intro-backdrop" aria-hidden="true" />
      <IntroArtwork litePerformanceMode={litePerformanceMode} />
      <div className="ai-intro-name" aria-hidden="true">{displayName}</div>
      <button className="ai-intro-skip" type="button" onClick={onComplete}>{isSinhala ? 'මඟ හරින්න' : 'Skip intro'}</button>
    </motion.section>
  );
}
