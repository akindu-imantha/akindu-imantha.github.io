import { useState } from 'react';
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

export default function ProjectCard({
  project,
  Component = 'article',
  variant = 'default',
  ...rest
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const previewHref = project.previewUrl ?? project.secondaryUrl ?? project.liveUrl;
  const actions = getProjectActions(project);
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
    </Component>
  );
}
