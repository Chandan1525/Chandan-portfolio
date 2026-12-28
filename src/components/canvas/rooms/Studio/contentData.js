// Local StudioRoom fallback. Sanity content takes priority when available.
// Dates below are example display dates. Replace them with your publishing dates.
export const PLATFORM_CONFIG = {
  website:  { label: 'Website',  color: '#0f766e', shape: 'tv',      icon: '🌐' },
  github:   { label: 'GitHub',   color: '#24292f', shape: 'monitor', icon: '💻' },
  linkedin: { label: 'LinkedIn', color: '#0a66c2', shape: 'phone',   icon: '💼' },
  youtube:  { label: 'YouTube',  color: '#ff0033', shape: 'tv',      icon: '▶' },
  instagram:{ label: 'Instagram',color: '#c13584', shape: 'phone',   icon: '📷' },
  blog:     { label: 'Blog',     color: '#334155', shape: 'monitor', icon: '📝' },
};

// Keep IDs unique. Add frontTexture and paintedFrontTexture paths only
// for custom screens. StudioRoom supplies both textures when omitted.
export const CONTENT_DATA = [
  {
    id: 'study-orbit',
    platform: 'website',
    title: 'StudyOrbit',
    description: 'A community platform for developers to share projects, join conversations and find opportunities.',
    url: 'https://study-orbit-taupe.vercel.app/',
    date: '2026-05-29',
  },
  {
    id: 'kiit-nexus',
    platform: 'website',
    device: 'monitor',
    title: 'KIIT Nexus',
    description: 'Explore our student community at KIIT, our projects and upcoming events.',
    url: 'https://kiitnexus.in/',
    date: '2026-08-22',
  },
  {
    id: 'chandan-github',
    platform: 'github',
    title: 'My GitHub',
    description: 'Browse my repositories and see the code behind my web development projects.',
    url: 'https://github.com/Chandan1525',
    date: '2026-11-24',
  },
  {
    id: 'chandan-linkedin',
    platform: 'linkedin',
    title: 'Connect with Chandan Kumar',
    description: 'Follow my progress in full-stack development, problem solving and student leadership.',
    url: 'https://www.linkedin.com/in/chandankumar34/',
    date: '2026-12-12',
  },
];

// Return the most recent dated item without reordering the input.
export function getLatestContent(items = CONTENT_DATA) {
  let latest = null;
  let newest = -Infinity;
  for (const item of items ?? []) {
    const time = Date.parse(item?.date);
    if (time > newest) {
      newest = time;
      latest = item;
    }
  }
  return latest;
}
