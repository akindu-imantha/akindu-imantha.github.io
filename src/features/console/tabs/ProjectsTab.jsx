import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { projects } from '../../../data/portfolioData';
import ProjectCard from '../ProjectCard';
import SectionTitle from '../SectionTitle';
import { fadeInUp, staggerContainer } from '../motionVariants';

function centeredOffset(gallery, card) {
  return card.offsetLeft - (gallery.clientWidth - card.offsetWidth) / 2;
}

export default function ProjectsTab({ data = {} }) {
  const featuredProjectsRef = useRef(null);
  const [activeFeaturedProject, setActiveFeaturedProject] = useState(0);
  const [goingBack, setGoingBack] = useState(false);
  const projectItems = data.projects ?? projects;
  const section = data.sections?.projects ?? {
    eyebrow: 'src/features/console/tabs/projects.sh',
    title: 'Selected work',
    text: 'The strongest builds are highlighted first, while private and supporting work stays visible in a cleaner secondary layout.',
  };
  const featuredProjects = projectItems
    .filter((project) => project.featured)
    .sort((left, right) => (left.featuredRank ?? 99) - (right.featuredRank ?? 99));
  const supportingProjects = projectItems.filter((project) => !project.featured);
  const Arrow = goingBack ? ChevronLeft : ChevronRight;
  const arrowLabel = goingBack
    ? data.ui?.previousProject ?? 'Previous project'
    : data.ui?.nextProject ?? 'Next project';

  useEffect(() => {
    const gallery = featuredProjectsRef.current;
    if (!gallery || featuredProjects.length < 2) return undefined;

    const updateActiveProject = () => {
      const end = gallery.scrollWidth - gallery.clientWidth;
      if (end <= 1) return;

      // Keep the direction through the middle cards, including after a swipe.
      if (gallery.scrollLeft <= 1) setGoingBack(false);
      else if (gallery.scrollLeft >= end - 1) setGoingBack(true);

      let nearest = 0;
      let distance = Infinity;
      for (const [index, card] of Array.from(gallery.children).entries()) {
        const delta = Math.abs(gallery.scrollLeft - centeredOffset(gallery, card));
        if (delta < distance) {
          nearest = index;
          distance = delta;
        }
      }
      setActiveFeaturedProject(nearest);
    };

    const observer = new ResizeObserver(updateActiveProject);
    observer.observe(gallery);
    gallery.addEventListener('scroll', updateActiveProject, { passive: true });
    return () => {
      observer.disconnect();
      gallery.removeEventListener('scroll', updateActiveProject);
    };
  }, [featuredProjects.length]);

  const scrollToFeaturedProject = (index) => {
    const gallery = featuredProjectsRef.current;
    const card = gallery?.children[index];
    if (!gallery || !card) return;

    gallery.scrollTo({
      left: centeredOffset(gallery, card),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <motion.div
      key="projects"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="console-section"
    >
      <SectionTitle
        eyebrow={section.eyebrow}
        title={section.title}
        text={section.text}
      />

      <div className="projects-layout">
        <div className="project-gallery" data-swipe-ignore>
          <div ref={featuredProjectsRef} className="featured-project-grid" id="featured-projects">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.title}
                Component={motion.article}
                project={project}
                ui={data.ui}
                variant="featured"
                variants={fadeInUp}
              />
            ))}
          </div>
          {featuredProjects.length > 1 && (
            <button
              type="button"
              className={`project-gallery-arrow${goingBack ? ' is-back' : ''}`}
              aria-controls="featured-projects"
              aria-label={arrowLabel}
              onClick={() => scrollToFeaturedProject(activeFeaturedProject + (goingBack ? -1 : 1))}
            >
              <Arrow size={22} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}
        </div>

        {featuredProjects.length > 1 ? (
          <div className="project-gallery-pagination" aria-label="Featured projects">
            {featuredProjects.map((project, index) => (
              <button
                key={project.title}
                type="button"
                className={index === activeFeaturedProject ? 'active' : ''}
                onClick={() => scrollToFeaturedProject(index)}
                aria-label={`Show project ${index + 1}: ${project.title}`}
                aria-current={index === activeFeaturedProject ? 'true' : undefined}
              />
            ))}
          </div>
        ) : null}

        {supportingProjects.length > 0 ? (
          <motion.section variants={fadeInUp} className="project-archive console-card">
            <div className="project-archive-copy">
              <p className="eyebrow">{data.ui?.additionalWork ?? 'Additional work'}</p>
              <h3>{data.ui?.supportingBuilds ?? 'Supporting and private builds'}</h3>
              <p>
                {data.ui?.supportingBuildsText ??
                  'Smaller or non-public projects stay grouped separately, so the main work gets a stronger first impression.'}
              </p>
            </div>

            <div className="project-list">
              {supportingProjects.map((project) => (
                <ProjectCard
                  key={project.title}
                  Component={motion.article}
                  project={project}
                  ui={data.ui}
                  variant="compact"
                  variants={fadeInUp}
                />
              ))}
            </div>
          </motion.section>
        ) : null}
      </div>
    </motion.div>
  );
}
