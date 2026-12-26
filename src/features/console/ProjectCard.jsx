import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Github, X } from 'lucide-react';
import { trackEvent } from '../../utils/analytics';

function getProjectActions(project) {
  if (project.actions?.length) {
    return project.actions;
  }

  return [
    project.liveUrl
      ? { label: project.primaryLinkLabel, href: project.liveUrl, variant: 'primary' }
      : null,
    project.secondaryUrl
      ? { label: project.secondaryLinkLabel, href: project.secondaryUrl, variant: 'secondary' }
      : null,
  ].filter(Boolean);
}

function getTechnologyTags(project) {
  if (Array.isArray(project.technologies) && project.technologies.length) {
    return project.technologies;
  }

  return String(project.stack ?? '')
    .split(',')
    .map((technology) => technology.trim())
    .filter(Boolean);
}

function ProjectCaseStudyModal({ project, onClose, ui = {} }) {
  useEffect(() => {
    if (!project) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, project]);

  if (!project || typeof document === 'undefined') return null;

  const caseStudy = project.caseStudy ?? {};
  const screenshots = caseStudy.images?.length
    ? caseStudy.images
    : project.previewImage
      ? [{ src: project.previewImage, alt: project.previewAlt ?? `${project.title} preview` }]
      : [];

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="case-study-modal-root"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <button
          type="button"
          className="case-study-modal-scrim"
          aria-label={ui.caseStudyClose ?? 'Close case study'}
          onClick={onClose}
        />
        <motion.article
          className="case-study-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
        >
          <header className="case-study-modal-header">
            <div>
              <p className="project-kicker">{project.category ?? 'Case study'}</p>
              <h2 id="case-study-title">{project.title}</h2>
              <p>{project.description}</p>
            </div>
            <button type="button" className="case-study-modal-close" onClick={onClose} aria-label={ui.caseStudyClose ?? 'Close case study'}>
              <X size={19} />
            </button>
          </header>

          {screenshots.length ? (
            <div className={`case-study-screenshots case-study-screenshots--${Math.min(screenshots.length, 3)}`}>
              {screenshots.slice(0, 3).map((image, index) => (
                <img key={`${image.src}-${index}`} src={image.src} alt={image.alt ?? project.title} loading={index ? 'lazy' : 'eager'} />
              ))}
            </div>
          ) : null}

          <div className="case-study-tech-list" aria-label={ui.technologies ?? 'Technologies'}>
            {getTechnologyTags(project).map((technology) => <span key={technology}>{technology}</span>)}
          </div>

          <div className="case-study-detail-grid">
            {[
              ['Problem', caseStudy.problem],
              ['Solution', caseStudy.solution],
              ['Result', caseStudy.result],
            ].map(([label, value]) => value ? (
              <section key={label}>
                <p className="project-kicker">{label}</p>
                <p>{value}</p>
              </section>
            ) : null)}
          </div>

          {caseStudy.features?.length ? (
            <section className="case-study-features">
              <p className="project-kicker">{ui.keyFeatures ?? 'Key features'}</p>
              <ul>
                {caseStudy.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </section>
          ) : null}

          <div className="case-study-modal-actions">
            {getProjectActions(project).filter((action) => action.href && !action.disabled).map((action) => (
              <a key={action.label} className={`project-link${action.variant === 'secondary' ? ' secondary' : ''}`} href={action.href} target="_blank" rel="noreferrer">
                {action.label.toLowerCase().includes('github') ? <Github size={15} /> : <ExternalLink size={15} />}
                {action.label}
              </a>
            ))}
          </div>
        </motion.article>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}

export default function ProjectCard({
  project,
  Component = 'article',
  variant = 'default',
  ui = {},
  ...rest
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCaseStudyOpen, setIsCaseStudyOpen] = useState(false);
  const previewHref = project.previewUrl ?? project.secondaryUrl ?? project.liveUrl;
  const actions = getProjectActions(project);
  const technologyTags = getTechnologyTags(project);
  const statusToneClass = project.statusTone ? `project-status--${project.statusTone}` : '';
  const className = ['project-card', 'console-card', `project-card--${variant}`].join(' ');

  return (
    <Component className={className} {...rest}>
      {project.previewImage ? (
        previewHref ? (
          <a
            className="project-preview"
            href={previewHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`${project.title} project preview`}
            onClick={() => trackEvent('project_preview_click', { label: project.title })}
          >
            <img
              src={project.previewImage}
              alt={project.previewAlt ?? `${project.title} preview`}
              loading="lazy"
              decoding="async"
            />
            <span className="project-preview-badge">{project.previewLabel ?? 'Watch Demo'}</span>
          </a>
        ) : (
          <div className="project-preview project-preview--static">
            <img
              src={project.previewImage}
              alt={project.previewAlt ?? `${project.title} preview`}
              loading="lazy"
              decoding="async"
            />
            <span className="project-preview-badge">{project.previewLabel ?? 'Project preview'}</span>
          </div>
        )
      ) : null}

      <div className="project-card-header">
        <div>
          {project.category ? <p className="project-kicker">{project.category}</p> : null}
          <p className="project-stack">{project.stack}</p>
          <div className="project-tech-list" aria-label={ui.technologies ?? 'Technologies'}>
            {technologyTags.map((technology) => <span key={technology}>{technology}</span>)}
          </div>
        </div>
        {project.statusText ? (
          <span className={['project-status', statusToneClass].filter(Boolean).join(' ')}>
            {project.statusText}
          </span>
        ) : null}
      </div>

      <div className={`project-card-copy ${isExpanded ? 'is-expanded' : ''}`}>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <button
          type="button"
          className="project-expand-toggle"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          aria-expanded={isExpanded}
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </button>
      </div>

      {actions.length > 0 ? (
        <div className="project-actions">
          {actions.map((action) => {
            const actionClassName = [
              'project-link',
              action.variant === 'secondary' ? 'secondary' : '',
              action.disabled ? 'is-disabled' : '',
            ]
              .filter(Boolean)
              .join(' ');

            if (action.disabled || !action.href) {
              return (
                <span
                  key={action.label}
                  className={actionClassName}
                  aria-disabled="true"
                  title={action.disabledMessage ?? 'This link is not publicly available yet.'}
                >
                  {action.label}
                </span>
              );
            }

            return (
              <a
                key={action.label}
                className={actionClassName}
                href={action.href}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackEvent('project_link_click', {
                    label: `${project.title} - ${action.label}`,
                  })
                }
              >
                {action.label}
              </a>
            );
          })}
        </div>
      ) : null}
      {project.caseStudy ? (
        <button
          type="button"
          className="project-link case-study-trigger"
          onClick={() => {
            setIsCaseStudyOpen(true);
            trackEvent('project_case_study_open', { label: project.title });
          }}
        >
          {ui.caseStudyLabel ?? 'View case study'}
        </button>
      ) : null}
      <ProjectCaseStudyModal
        project={isCaseStudyOpen ? project : null}
        onClose={() => setIsCaseStudyOpen(false)}
        ui={ui}
      />
    </Component>
  );
}
