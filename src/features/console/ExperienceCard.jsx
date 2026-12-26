import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import PortfolioImageLightbox from '../../components/PortfolioImageLightbox';

export default function ExperienceCard({ item, Component = 'article', ...rest }) {
  const [activeImage, setActiveImage] = useState(null);

  return (
    <Component className="timeline-item console-card" {...rest}>
      <span>{item.period}</span>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
      {item.images ? (
        <div className="experience-gallery">
          {item.images.map((image) => (
            <button
              key={image.src}
              type="button"
              className="experience-media"
              aria-haspopup="dialog"
              onClick={() => setActiveImage(image)}
            >
              <img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
              <ZoomIn size={18} aria-hidden="true" />
            </button>
          ))}
          <PortfolioImageLightbox item={activeImage} onClose={() => setActiveImage(null)} />
        </div>
      ) : null}
    </Component>
  );
}
