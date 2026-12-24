# Zahra Esparghami, personal portfolio

My personal site: what I study, what I have built, and where I want to take it.

![Home page: a portrait of Zahra behind a laptop, drawn with thousands of points, on a burgundy and forest ground](docs/images/home.webp)

**Why it looks and behaves this way is explained in [DESIGN.md](DESIGN.md).**

## What is inside

| Page | Purpose |
| --- | --- |
| Home | Who I am, in one screen |
| About | The person, fields, experience, education, how I work |
| Projects | Five case studies and thirteen more projects, each labelled with its real status |
| Journey | Five chapters: four that happened and one that is a plan |
| Research | The conference paper, studies, talks and events |
| Ventures | ZED, Espergas, The Business Algorithm, and how I read a business |
| Contact | Email and accounts |

Every page exists in English (`/en`) and Turkish (`/tr`).

Built with Next.js, React, TypeScript, Tailwind CSS and MDX. The portrait runs on plain WebGL, the background on a 2D canvas and the music on the Web Audio API, so there is no 3D, animation or audio library. Every page is generated as static HTML.

## Run it

```bash
npm install
npm run dev
```

The site opens at http://localhost:3000. For a production build, use `npm run build` and then `npm run start`.

## Where to change things

| To change | Edit |
| --- | --- |
| Personal details, experience, journey, goals | `content/en/site.ts` and `content/tr/site.ts` |
| A project, or a new one | `content/en/work/*.mdx` and `content/tr/work/*.mdx` |
| A smaller project | `archive` in both `site.ts` files, picture in `public/img/glass` |
| Colors and the three themes | the top of `app/globals.css` |
| Music and interface sounds | `lib/sound.ts` |
| How the portrait moves | `components/portrait.tsx` |
| Languages | `lib/i18n.ts` |

A project without a status, a role or its system steps fails the build. A text missing from the Turkish file fails it too. That is deliberate.

## Publishing

Live at https://zhrespar.github.io/zahra-esparghami-portfolio/. Every push to `main` builds the site and publishes it with GitHub Pages (`.github/workflows/pages.yml`).

To host it on its own domain instead, leave `NEXT_PUBLIC_BASE_PATH` empty and set `NEXT_PUBLIC_SITE_URL` to that domain. Canonical links, the sitemap and the sharing image use it.

## Credits and rights

The layout and interaction style are based on [saifullah.dev](https://www.saifullah.dev/about). The code, portrait and music here were made for this site; [DESIGN.md](DESIGN.md#the-reference) explains what was borrowed and what was not. Typefaces: Antonio and IBM Plex Mono.

The photos, portrait and texts are personal and may not be reused.
