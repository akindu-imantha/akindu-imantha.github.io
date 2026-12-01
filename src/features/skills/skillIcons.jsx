import {
  Atom,
  Blocks,
  Braces,
  Brush,
  Coffee,
  Code2,
  Database,
  FileCode2,
  FileImage,
  FileText,
  Film,
  GitBranch,
  Image,
  MonitorCog,
  Palette,
  PenTool,
  Server,
} from 'lucide-react';

const skillIconMap = {
  React: Atom,
  JavaScript: Braces,
  HTML: FileCode2,
  CSS: Palette,
  'C#': Code2,
  Java: Coffee,
  Python: Code2,
  'C++': Blocks,
  Laravel: Server,
  PHP: FileCode2,
  MySQL: Database,
  'MS Office': FileText,
  'Adobe Photoshop': Image,
  'Adobe Illustrator': PenTool,
  'Adobe Premiere Pro': Film,
  'Visual Studio': MonitorCog,
  GitHub: GitBranch,
  'Behance portfolio': Palette,
  'Design-focused work': Brush,
  'Visual presentation': FileImage,
};

const skillColorMap = {
  React: '#61dafb',
  JavaScript: '#f7df1e',
  HTML: '#e34f26',
  CSS: '#1572b6',
  'C#': '#9b4f96',
  Java: '#f89820',
  Python: '#3776ab',
  'C++': '#00599c',
  Laravel: '#ff2d20',
  PHP: '#777bb4',
  MySQL: '#4479a1',
  'MS Office': '#d83b01',
  'Adobe Photoshop': '#31a8ff',
  'Adobe Illustrator': '#ff9a00',
  'Adobe Premiere Pro': '#9999ff',
  'Visual Studio': '#9b4f96',
  GitHub: '#f4f4f5',
  'Behance portfolio': '#1769ff',
  'Design-focused work': '#c084fc',
  'Visual presentation': '#38bdf8',
};

export function SkillPill({ label }) {
  const Icon = skillIconMap[label];

  return (
    <span className="skill-pill" style={{ '--skill-color': skillColorMap[label] ?? '#a78bfa' }}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

export function SkillOrb({ label, index = 0 }) {
  const Icon = skillIconMap[label];

  return (
    <div
      className="skill-orb"
      style={{ '--skill-color': skillColorMap[label] ?? '#a78bfa', '--skill-delay': `${index * 55}ms` }}
    >
      <div className="skill-orb-ring">
        <div className="skill-orb-core">
          {Icon ? <Icon size={25} strokeWidth={2.2} aria-hidden="true" /> : <span aria-hidden="true">{label.slice(0, 2)}</span>}
        </div>
      </div>
      <span>{label}</span>
    </div>
  );
}
