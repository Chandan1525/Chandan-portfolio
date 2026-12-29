import { profile, rooms } from './src/config/profile.js';
import { studioProfiles } from './src/components/canvas/rooms/Studio/contentData.js';
import { galleryProjects } from './src/config/galleryProjects.js';

const { name, role, location, email, phone, resume } = profile;
const links = [
  ...galleryProjects.map(({ title, url }) => [title, url]),
  ...studioProfiles.map(({ platform, url }) => [platform, url]),
  ['Resume', resume], [email, 'mailto:' + email], [phone, 'tel:' + phone],
];
const summary = ['# ' + name, role + ' in ' + location, ...links.map(([label, url]) => '- [' + label + '](' + url + ')')].join('\n');
const person = {
  '@context': 'https://schema.org', '@type': 'Person', name,
  jobTitle: role, homeLocation: { '@type': 'Place', name: location },
  email, telephone: phone, sameAs: studioProfiles.map(item => item.url),
};

export function generateSeoHtml() {
  return {
    name: 'portfolio-metadata',
    configureServer(server) {
      server.middlewares.use('/llms.txt', (_, res) => {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(summary);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: summary });
    },
    transformIndexHtml(html) {
      const nav = Object.values(rooms).map(({ path, title }) => [title.split(' | ')[0], path]);
      const list = [...nav, ...links].map(([label, url]) => `<li><a href="${url}">${label}</a></li>`).join('\n');
      return html.replace('<!-- portfolio-links -->', `<h1>${name}</h1><p>${role} in ${location}</p><ul>${list}</ul>`)
        .replace('</head>', `<script type="application/ld+json">${JSON.stringify(person)}</script></head>`);
    },
  };
}
