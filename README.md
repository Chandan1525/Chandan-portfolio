# Chandan Kumar | Portfolio

An interactive, hand-drawn 3D portfolio. Walk down a sketched corridor, open a door and explore my projects, story and profiles.

**[View the live site →](https://chandan-k.vercel.app/)**

## The rooms

| Room | Route | What’s inside |
| --- | --- | --- |
| Corridor | `/` | The entrance and the doors to every room |
| About | `/about` | Fly through my story and skills |
| Gallery | `/gallery` | My featured projects |
| Studio | `/studio` | GitHub, LinkedIn, Instagram and X |
| Contact | `/contact` | Ways to reach me |

## Features

- Explorable 3D scene with scroll, touch and keyboard controls
- Hand-painted textures, custom shaders and paper-style transitions
- Ambient sounds and door effects
- Unlockable achievements
- Adjustable entrance brightness
- Performance tiers that adapt to the device
- Screen reader overlay
- Generated SEO metadata, structured data and `llms.txt`
- A lightweight static links page at `/start`

## Tech stack

- **UI:** React 19
- **3D:** Three.js, React Three Fiber, Drei
- **Animation:** GSAP
- **Styling:** Sass
- **Tooling:** Vite 8, ESLint

## Featured projects

| Project | Description | Built with |
| --- | --- | --- |
| [StudyOrbit](https://study-orbit-taupe.vercel.app/) | Students share study materials and discover hackathons, internships and tech news in one feed. | Next.js, Express, MongoDB, Socket.IO |
| [KIITNEXUS](https://kiitnexus.in/) | KIIT students find teammates, explore campus projects and build products together. | Next.js, React, JavaScript, CSS |

## Getting started

You need Node.js 20.19+ (20.x), 22.13+ (22.x) or 24+.

```bash
git clone https://github.com/Chandan1525/Chandan-portfolio.git
cd Chandan-portfolio
npm install
npm run dev
```

Then open the local URL shown in the terminal (usually `http://localhost:5173`).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Project structure

```text
public/              Textures, sounds, fonts and the /start page
src/
  components/
    canvas/          3D entrance, corridor, rooms and shaders
    dom/             Preloader and page transitions
    ui/              Navigation, overlays and achievements
  config/            Profile details, projects and preload lists
  context/           Audio, scene, performance and achievement state
  hooks/             Camera controls and document metadata
  styles/            Sass stylesheets
seo-plugin.js        Build-time SEO generation
```

## Updating content

| To change | Edit |
| --- | --- |
| Name, contact details, résumé, page titles | `src/config/profile.js` |
| Gallery projects | `src/config/galleryProjects.js` |
| Social profiles | `src/components/canvas/rooms/Studio/contentData.js` |

The `/start` page and `index.html` contain their own copies of some details, so update those too.

## Connect

[GitHub](https://github.com/Chandan1525) · [LinkedIn](https://www.linkedin.com/in/chandankumar34/) · [X](https://x.com/chandan_1525) · [Email](mailto:chandan9a15@gmail.com)