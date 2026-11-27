import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ScrollHint({ label = 'More below' }) {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    let frame = 0;
    let previousVisibility = false;
    const updateHint = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const scrollPosition = window.scrollY + window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const canScrollMore = scrollPosition < documentHeight - 16;
        if (canScrollMore !== previousVisibility) {
          previousVisibility = canScrollMore;
          setShowHint(canScrollMore);
        }
      });
    };

    updateHint();
    window.addEventListener('scroll', updateHint, { passive: true });
    window.addEventListener('resize', updateHint);

    return () => {
      window.removeEventListener('scroll', updateHint);
      window.removeEventListener('resize', updateHint);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button
      type="button"
      className={`scroll-hint ${showHint ? '' : 'is-hidden'}`}
      onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' })}
      aria-label={label}
    >
      <span>{label}</span>
      <ChevronDown size={18} />
    </button>
  );
}
