import { useEffect } from 'react';
import { motion } from 'framer-motion';
import './AIIntro.css';

export const INTRO_DURATION = 6000;

const particleSeeds = [
  [7, 38, -54, 36], [12, 66, 62, -22], [18, 24, -30, 55], [22, 78, 44, 18],
  [27, 18, 58, 40], [31, 60, -65, -28], [36, 34, 36, 54], [40, 82, -40, -48],
  [45, 20, 64, 28], [49, 72, -54, -36], [54, 31, 30, 58], [58, 80, -62, 12],
  [63, 18, 42, -42], [68, 62, -48, 48], [72, 28, 58, 32], [77, 77, -36, -54],
  [82, 24, 42, 52], [86, 67, -58, -30], [91, 37, 64, -38], [96, 58, -40, 44],
  [15, 48, 52, 58], [34, 45, -52, 42], [66, 48, 48, -50], [89, 50, -56, 50],
];

const circuitPaths = [
  'M720 450H590V356H462V294H322', 'M720 450H570V510H438V574H300',
  'M720 450H642V292H566V220H470', 'M720 450H620V628H526V694H408',
  'M720 450H510V410H380V366H250', 'M720 450H536V490H358V536H216',
  'M720 450H850V356H978V294H1118', 'M720 450H870V510H1002V574H1140',
  'M720 450H798V292H874V220H970', 'M720 450H820V628H914V694H1032',
  'M720 450H930V410H1060V366H1190', 'M720 450H904V490H1082V536H1224',
  'M590 356V270H534V190H482', 'M570 510V610H510V740H460',
  'M850 356V270H906V190H958', 'M870 510V610H930V740H980',
];

const circuitNodes = [
  [322, 294], [300, 574], [470, 220], [408, 694], [250, 366], [216, 536],
  [1118, 294], [1140, 574], [970, 220], [1032, 694], [1190, 366], [1224, 536],
];

function DeveloperIllustration() {
  return (
    <svg className="ai-intro-character" viewBox="0 0 440 560" aria-hidden="true">
      <defs>
        <linearGradient id="ai-hoodie" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#17243f" /><stop offset=".56" stopColor="#090e1d" /><stop offset="1" stopColor="#201039" />
        </linearGradient>
        <linearGradient id="ai-face" x1="0" y1="0" x2=".9" y2="1">
          <stop offset="0" stopColor="#ffc79f" /><stop offset="1" stopColor="#c77e69" />
        </linearGradient>
        <linearGradient id="ai-hair" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#21162e" /><stop offset=".55" stopColor="#090b17" /><stop offset="1" stopColor="#513276" />
        </linearGradient>
        <linearGradient id="ai-sleeve" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#111b30" /><stop offset="1" stopColor="#080a13" />
        </linearGradient>
      </defs>
      <ellipse cx="224" cy="536" rx="168" ry="16" fill="#060812" opacity=".8" />
      <path d="M54 560c9-95 28-155 82-184 22-12 48-19 82-19h20c38 0 72 10 96 29 40 31 58 89 66 174z" fill="url(#ai-hoodie)" stroke="#384f79" strokeWidth="3" />
      <path d="M155 369c15 35 37 53 72 53 37 0 60-19 75-56l21 10c-4 58-39 99-96 99-55 0-90-37-97-94z" fill="#11172a" stroke="#51658b" strokeWidth="3" />
      <path d="M180 296h94v88c-8 30-27 45-47 45-24 0-39-18-47-47z" fill="url(#ai-face)" />
      <path d="M151 187c0-69 34-116 91-116 62 0 98 49 94 119l-10 79c-8 55-45 91-83 91-43 0-78-37-84-95z" fill="url(#ai-face)" stroke="#f3b08f" strokeWidth="2" />
      <path d="M143 213c-17-66 1-133 39-163 14-11 29-15 39-14 25-29 73-32 104-11 42 28 54 77 41 133l-11 38-13-52c-18 4-36-3-48-16-15 17-41 25-64 19-17 15-40 23-66 20l-7 53z" fill="url(#ai-hair)" stroke="#64458b" strokeWidth="4" strokeLinejoin="round" />
      <path d="M152 139c21-36 43-42 67-43-5 23-22 40-46 48 31-2 57-15 75-37-1 25-14 44-34 56 41-6 73-25 92-55 11 25 28 39 48 43l-11-52c-15-62-52-87-104-82-57 5-91 49-87 122z" fill="url(#ai-hair)" />
      <path d="M180 231c13-9 27-10 41-3M264 227c13-9 27-8 38 1" fill="none" stroke="#392532" strokeWidth="7" strokeLinecap="round" />
      <path d="M187 248c8-8 19-8 27 0M275 246c8-7 18-7 25 0" fill="none" stroke="#111a29" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="199" cy="250" rx="4" ry="6" fill="#f5f7ff" /><ellipse cx="287" cy="248" rx="4" ry="6" fill="#f5f7ff" />
      <path d="M246 247c-1 23-6 39-13 48 7 6 16 8 25 4M218 320c16 9 33 9 49-1" fill="none" stroke="#8f4e56" strokeWidth="3" strokeLinecap="round" />
      <path d="M111 414c22-38 52-57 87-62l31 49 37-49c47 9 79 31 97 67l-37 40 29 101H84l25-105-32-34z" fill="url(#ai-sleeve)" stroke="#38537e" strokeWidth="4" strokeLinejoin="round" />
      <path d="M198 354l31 47-33 45-34-77zM266 354l-37 47 34 45 35-77z" fill="#0c1324" stroke="#50668f" strokeWidth="3" />
      <path d="M164 443l65 52 62-52M178 475l8 69M280 475l-8 69" fill="none" stroke="#50668f" strokeWidth="3" />
      <text x="229" y="465" textAnchor="middle" fill="#c7a5ff" fontFamily="Outfit, sans-serif" fontSize="31" fontWeight="800" fontStyle="italic">AI</text>
      <path d="M80 559c9-64 13-100 33-128 13 25 29 37 48 39l-16 89zM363 559l-21-87c21-7 33-23 44-43 21 34 27 75 32 130z" fill="#080b15" stroke="#293d62" strokeWidth="3" />
      <path d="M84 556h330" stroke="#4d76ca" strokeWidth="2" opacity=".75" />
    </svg>
  );
}

function AnimationArtwork() {
  return (
    <svg className="ai-intro-artwork" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ai-energy-gradient" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5ee7ff" /><stop offset=".48" stopColor="#5378ff" /><stop offset="1" stopColor="#c366ff" /></linearGradient>
        <linearGradient id="ai-logo-gradient" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#f15aff" /><stop offset=".5" stopColor="#9868ff" /><stop offset="1" stopColor="#52edff" /></linearGradient>
        <radialGradient id="ai-logo-aura"><stop offset="0" stopColor="#9b52ff" stopOpacity=".6" /><stop offset="1" stopColor="#091020" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="ai-intro-energy">
        <path className="ai-energy-glow" d="M-40 448C140 340 205 542 390 438S638 385 740 448 932 526 1070 411 1284 343 1480 443" />
        <path className="ai-energy-line ai-energy-line--one" d="M-40 448C140 340 205 542 390 438S638 385 740 448 932 526 1070 411 1284 343 1480 443" />
        <path className="ai-energy-line ai-energy-line--two" d="M-30 490C150 400 226 535 405 462S622 407 750 472 958 512 1094 433 1292 390 1470 462" />
        <path className="ai-energy-line ai-energy-line--three" d="M-20 412C168 492 230 365 400 425S624 516 760 421 945 369 1092 426 1292 496 1460 408" />
        {particleSeeds.map(([x, y, dx, dy], index) => (
          <circle key={index} className={`ai-intro-particle${index % 4 === 0 ? ' is-purple' : ''}`} cx={`${x}%`} cy={`${y}%`} r={index % 3 === 0 ? 2.3 : 1.5} style={{ '--particle-x': `${dx}px`, '--particle-y': `${dy}px`, '--particle-delay': `${(index % 8) * -0.23}s` }} />
        ))}
      </g>
      <g className="ai-intro-circuits">
        {circuitPaths.map((path, index) => <path key={path} className="ai-circuit-line" style={{ '--circuit-delay': `${(index % 6) * 0.07}s` }} d={path} />)}
        {circuitNodes.map(([cx, cy], index) => <circle key={index} className="ai-circuit-node" cx={cx} cy={cy} r="3" />)}
      </g>
      <circle className="ai-logo-aura" cx="720" cy="450" r="285" fill="url(#ai-logo-aura)" />
      <g className="ai-intro-logo" fill="none" stroke="url(#ai-logo-gradient)" strokeLinecap="round" strokeLinejoin="round">
        <path className="ai-logo-path ai-logo-path--a" pathLength="100" d="M546 570 667 293 788 570M590 474h154" />
        <path className="ai-logo-path ai-logo-path--i" pathLength="100" d="M862 390 794 570M886 341h2" />
        <path className="ai-logo-path ai-logo-path--i-cap" pathLength="100" d="M837 328h58" />
      </g>
    </svg>
  );
}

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
        aria-label={isSinhala ? `${displayName} කළඹ හඳුන්වාදීම` : `${displayName} portfolio introduction`}
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.36, ease: 'easeInOut' }}
      >
        <div className="ai-intro-grid" aria-hidden="true" />
        <AnimationArtwork />
        <button className="ai-intro-skip" type="button" onClick={onComplete}>
          {isSinhala ? 'මඟ හරින්න' : 'Skip intro'} <span aria-hidden="true">↗</span>
        </button>
        <div className="ai-intro-mark" aria-hidden="true"><span>AI</span><i /></div>

        <div className="ai-intro-welcome">
          <div className="ai-intro-welcome-brand">
            <span className="ai-intro-brand-mark">AI</span>
            <span>{displayName}<small>DREAM. CODE. INNOVATE.</small></span>
          </div>
          <div className="ai-intro-welcome-layout">
            <div className="ai-intro-character-wrap"><DeveloperIllustration /></div>
            <div className="ai-intro-copy">
              <p className="ai-intro-welcome-kicker">{isSinhala ? 'ආයුබෝවන්, මගේ කළඹට' : 'Welcome to my portfolio'} <span>✦</span></p>
              <h1>{displayName}</h1>
              <p className="ai-intro-aka">{isSinhala ? 'වෙනත් නම' : 'AKA'} <strong>AI</strong></p>
              <p className="ai-intro-role">IT Undergraduate <i /> Developer <i /> Cyber Security Enthusiast</p>
              <p className="ai-intro-slogan">{isSinhala ? 'අදහස් නවෝත්පාදන විසඳුම් බවට.' : 'Turning Ideas into'} <span>{isSinhala ? '' : 'Innovative Solutions.'}</span></p>
              <div className="ai-intro-motto"><span /> DREAM. CODE. INNOVATE.</div>
            </div>
          </div>
          <div className="ai-intro-scroll-cue"><span /> {isSinhala ? 'පහළට scroll කරන්න' : 'Scroll to explore'} <b>↓</b></div>
        </div>
      </motion.section>
  );
}
