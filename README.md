# Zahra Esparghami, computer engineering portfolio

My personal site: what I study, what I have built, and where I want to take it.

![Home page: a portrait of Zahra behind a laptop, drawn with thousands of points, on a burgundy and forest ground](docs/images/home.webp)

**Why it looks and behaves this way is explained in [DESIGN.md](DESIGN.md).**

## What is inside

| Page | Purpose |
| --- | --- |
| Home | Who I am, in one screen |
| About | Fields, experience, education, how I work |
| Projects | Five case studies, each labelled with its real status |
| Journey | What happened so far, and what is still a plan |
| Contact | Email and accounts |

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
| Personal details, experience, journey, goals | `content/en/site.ts` |
| A project, or a new one | `content/en/work/*.mdx` |
| Colors and the three themes | the top of `app/globals.css` |
| Music and interface sounds | `lib/sound.ts` |
| How the portrait moves | `components/portrait.tsx` |
| Languages | `lib/i18n.ts` |

A project without a status, a role or its system steps fails the build. That is deliberate.

Before deploying, set `NEXT_PUBLIC_SITE_URL` to the real domain. Canonical links, the sitemap and the sharing image use it.

## Credits and rights

The layout and interaction style are based on [saifullah.dev](https://www.saifullah.dev/about). The code, portrait and music here were made for this site; [DESIGN.md](DESIGN.md#the-reference) explains what was borrowed and what was not. Typefaces: Antonio and IBM Plex Mono.

The photos, portrait and texts are personal and may not be reused.
