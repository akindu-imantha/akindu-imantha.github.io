import {
  siBehance,
  siCplusplus,
  siCss,
  siDotnet,
  siGithub,
  siHtml5,
  siJavascript,
  siLaravel,
  siMysql,
  siOpenjdk,
  siPhp,
  siPython,
  siReact,
} from 'simple-icons';

const skillIconMap = {
  React: siReact,
  JavaScript: siJavascript,
  HTML: siHtml5,
  CSS: siCss,
  'C#': siDotnet,
  Java: siOpenjdk,
  Python: siPython,
  'C++': siCplusplus,
  Laravel: siLaravel,
  PHP: siPhp,
  MySQL: siMysql,
  GitHub: siGithub,
  'Behance portfolio': siBehance,
};

const brandMonograms = {
  'MS Office': 'MS',
  'Adobe Photoshop': 'Ps',
  'Adobe Illustrator': 'Ai',
  'Adobe Premiere Pro': 'Pr',
  'Visual Studio': 'VS',
  'Design-focused work': 'D',
  'Visual presentation': 'V',
};

function SkillIcon({ label, size = 22 }) {
  const icon = skillIconMap[label];

  if (icon?.path) {
    return (
      <svg
        className="skill-brand-icon"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        role="img"
        aria-label={`${icon.title} logo`}
      >
        <path d={icon.path} />
      </svg>
    );
  }

  if (icon) {
    const Icon = icon;
    return <Icon size={size} aria-hidden="true" />;
  }

  return <span className="skill-brand-monogram" aria-hidden="true">{brandMonograms[label] ?? label.slice(0, 2)}</span>;
}

export function SkillPill({ label }) {
  return (
    <span className="skill-pill">
      <SkillIcon label={label} size={16} />
      <span>{label}</span>
    </span>
  );
}

export function SkillItem({ label }) {
  return (
    <div className="skill-orb">
      <span className="skill-orb-icon"><SkillIcon label={label} /></span>
      <span>{label}</span>
    </div>
  );
}
