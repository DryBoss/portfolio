# dryboss.github.io

The portfolio of **Taiham (DryBoss)**: a full stack developer and machine learning engineer.
Instead of a scroll of sections, the site is a card table: you're dealt an intro card, a featured
highlight that flips over, and a hand of cards to play (**Projects**, **Research**). Pull the cord
on the light bulb to switch the lights off.

## Highlights

- **Card-table UI**: pixel type with pixel-art suits and icons, hard offset shadows, chunky
  pressable buttons, tilting holographic cards and a playable hand of navigation cards (`P` / `R`
  on the keyboard). Inner pages share a header whose section tabs are cards picked up off the
  table.
- **Pull-cord theme switch** on every page (GSAP Draggable + MorphSVG): a bulb and cord hanging
  from a plate on the ceiling. Pull the cord or tap its end: the lights switch instantly with a
  synthesized click. `L` toggles it from anywhere, and a hidden switch serves keyboards and
  screen readers. No flash of the wrong theme on load. Playing cards keep their light card stock
  when the lights go off.
- **Projects as a deck**: every project is a trading card with its first screenshot as the art,
  a suit for its category and a rank for its priority (the top project is the Ace). Filter by
  suit (shareable `?category=` links), open a card in a modal over the deck, or visit its
  standalone, indexable page.
- **Server-rendered and cached**: pages are pre-rendered with ISR and refreshed in the background,
  so content is in the HTML for search engines and link previews.
- **Generated social cards**: Open Graph images for the site and for every project.
- **Resilient**: if the database is unreachable the build still succeeds, live pages keep serving
  their last good version, and errors get a friendly "Misdeal!" screen with a retry (inside the
  site header, so there is always a way back).
- **Accessible**: keyboard reachable, focus-trapped modal, skip link, visible focus rings, and
  `prefers-reduced-motion` respected throughout.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · GSAP ·
MongoDB (Mongoose) · Cloudinary (images) · Vercel Analytics & Speed Insights

## Getting started

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/dryboss/dryboss.github.io.git
cd dryboss.github.io
npm install
cp .env.example .env.local   # then fill in MONGODB_URI
npm run dev
```

Open http://localhost:3000. Without `MONGODB_URI` the site still runs; the project and
featured sections just show their empty states.

### Environment variables

| Variable               | Required | Purpose                                                                                                                                |
| ---------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `MONGODB_URI`          | yes      | MongoDB connection string for projects and highlights.                                                                                 |
| `NEXT_PUBLIC_SITE_URL` | no       | Canonical site URL used in metadata, the sitemap and social cards. Defaults to the Vercel production URL, then `http://localhost:3000`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for `npm run images` | Cloudinary credentials for uploading project screenshots. Never needed by the site itself. |

### Scripts

| Command             | What it does                    |
| ------------------- | ------------------------------- |
| `npm run dev`       | Start the dev server            |
| `npm run build`     | Production build                |
| `npm start`         | Serve the production build      |
| `npm run lint`      | ESLint                          |
| `npm run typecheck` | TypeScript, no emit             |
| `npm run images`    | Upload project screenshots (below) |

### Adding project images

Image files live on **Cloudinary**; MongoDB only stores their URLs (in `project-details.images`).
That keeps the database small and lets Cloudinary serve resized WebP/AVIF from its CDN.

```bash
# Append screenshots (local files or URLs) to a project; the first image is its cover card.
npm run images -- "My Project" ./shots/home.png ./shots/detail.png

# Replace all of a project's images instead of appending.
npm run images -- "My Project" ./shots/new-cover.png --replace
```

The project name is matched loosely (case, spaces and punctuation ignored). Changes show up on the
site within a minute.

## Content

Content lives in MongoDB. Reads are cached for 60 seconds and pages refresh in the background, so
edits show up on the live site within a minute or so.

**`projects`**: one document per card in the deck.

| Field          | Type       | Notes                                                                                  |
| -------------- | ---------- | -------------------------------------------------------------------------------------- |
| `name`         | string     | Required. Also used to build the URL (`/projects/game-of-life`).                       |
| `description`  | string     | Short summary shown on the card.                                                       |
| `technologies` | string[]   | The first three appear on the card.                                                    |
| `field`        | string[]   | Categories: `web`, `mobile`, `machine learning`, `quantum computing`, `games`.         |
| `type`         | string     | Card art when there is no screenshot: `game`, `research`, `web`, `mobile`, `ml`, `data`, `quantum`. |
| `priority`     | number     | Higher comes first and gets the higher rank.                                           |

**`project-details`**: the expanded view, matched to a project by `name` (case and
punctuation don't matter). A project without details still gets a page built from its summary.

| Field          | Type                         | Notes                                                                   |
| -------------- | ---------------------------- | ----------------------------------------------------------------------- |
| `description`  | string                       | Blank lines separate paragraphs.                                        |
| `technologies` | string[]                     | Full stack list.                                                        |
| `links`        | `{ label: url }` or `[{ title, url }]` | Only `http(s)`, `mailto:` and site-relative links are rendered. |
| `images`       | string[]                     | Screenshot URLs; the first is also the card's art in the deck. Cloudinary URLs are resized and served as WebP/AVIF. |

**`featured`**: highlights that rotate on the home page.

| Field         | Type   | Notes                                                                                   |
| ------------- | ------ | --------------------------------------------------------------------------------------- |
| `title`       | string | Required.                                                                               |
| `description` | string |                                                                                         |
| `link`        | string | Optional URL or `/path`. If omitted, links to the project with the same name, if any.   |

Publications on the research page are listed in
`src/app/(menu-groups)/research/_researchComponent/publications.tsx`.

## Project structure

```
src/
  app/
    page.tsx                 home: intro card, featured highlights, hand of cards
    (menu-groups)/
      layout.tsx             shared frame of the inner pages: header, tabs, footer
      projects/              the deck, project pages, and the @modal intercepting route
      research/
      achievements/          placeholder (not indexed)
    _appComponents/          shared UI: page shell, suits, icons, the ceiling light (theme/), modal, images,
                             error card; ui.ts holds the button/panel/card class recipes
    _homeComponents/         home page pieces: intro card, featured highlights, hand of cards
    api/                     public JSON endpoints (projects, project details, features)
    opengraph-image.tsx      generated social card (projects have their own)
    sitemap.ts, robots.ts
  lib/
    data.ts                  cached, normalized MongoDB reads and the error policy
    db-connect.ts            pooled connection with fast failure
    categories.ts, slug.ts   suits, ranks and URL slugs
    pixel.ts, pixel-icons.ts pixel-art helpers and every icon on the site
    suits.ts                 the pixel-art suits (site and social images)
    site.ts                  name, links and site URL in one place
```

## Deployment

Built for Vercel (Analytics and Speed Insights are wired in). Set `MONGODB_URI` (and optionally
`NEXT_PUBLIC_SITE_URL`) in the project's environment variables. The site needs a Node.js server,
so a purely static host is not enough.

## License

This project is licensed under the MIT License.
