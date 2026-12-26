import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ZoomIn, ZoomOut } from 'lucide-react';

function ImageDialog({ item, onClose }) {
  const dialogRef = useRef(null);
  const [zoomed, setZoomed] = useState(false);
  const gallery = item.gallery?.length ? item.gallery : [item];
  const label = item.label || item.alt;
  const ZoomIcon = zoomed ? ZoomOut : ZoomIn;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <motion.dialog
      ref={dialogRef}
      className="portfolio-image-lightbox-root"
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onWheel={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      <div className="portfolio-image-lightbox-scrim" onClick={onClose} />
      <motion.div
        className="portfolio-image-lightbox"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <div className="portfolio-image-lightbox-caption">
          <span>{label}</span>
          {item.href && item.external ? (
            <a href={item.href} target="_blank" rel="noreferrer">
              View profile
            </a>
          ) : null}
          {gallery.length === 1 && (
            <button
              type="button"
              className="portfolio-image-lightbox-zoom"
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              onClick={() => setZoomed((current) => !current)}
            >
              <ZoomIcon size={20} />
            </button>
          )}
          <button type="button" className="portfolio-image-lightbox-close" onClick={onClose} aria-label="Close image preview">
            <X size={20} />
          </button>
        </div>
        <div
          className={`portfolio-image-lightbox-collage portfolio-image-lightbox-collage--${gallery.length}${zoomed ? ' is-zoomed' : ''}`}
          tabIndex={zoomed ? 0 : undefined}
        >
          {gallery.map((image, index) => (
            <img
              key={`${image.src}-${index}`}
              src={image.src}
              alt={image.alt || item.alt}
              onError={(event) => {
                if (item.fallbackSrc && event.currentTarget.getAttribute('src') !== item.fallbackSrc) {
                  event.currentTarget.src = item.fallbackSrc;
                }
              }}
            />
          ))}
        </div>
      </motion.div>
    </motion.dialog>
  );
}

export default function PortfolioImageLightbox({ item, onClose }) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {item && <ImageDialog key={item.src} item={item} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}
