# Idea Innovation Cell (IIC) — Frontend

Next.js App Router frontend (TypeScript + Tailwind CSS) for Idea Innovation Cell, Veer Surendra Sai University of Technology (VSSUT), Burla, Odisha.

## Folder Structure

```text
frontend/
├── public/images/
│   ├── brand/                # Club logo (iic-logo.svg) and Open Graph preview (og-image.png)
│   └── _placeholders/        # Neutral grey WebP placeholders for sample data
├── src/
│   ├── app/                  # App Router pages, loading/not-found UI, icon.png, sitemap.ts, robots.ts
│   │   ├── page.tsx          # / (Static 4-stage Home page)
│   │   ├── about/page.tsx    # /about
│   │   ├── projects/         # /projects
│   │   ├── events/           # /events
│   │   ├── achievements/     # /achievements (Achievements log + OUR PATENTS)
│   │   ├── media-coverage/   # /media-coverage
│   │   ├── team/             # /team (redirects to newest), /team/[batch], /team/others
│   │   └── contact/          # /contact
│   ├── components/
│   │   ├── about/            # AboutCursorAura
│   │   ├── achievements/     # AchievementRow, PatentCard, section loaders & skeletons
│   │   ├── common/           # Container, SectionHeading, SafeImage, SkeletonCard, Empty/ErrorState, Reveal, ArrowIcon
│   │   ├── contact/          # ContactForm
│   │   ├── effects/          # GridSpotlight, OrbitalPlate, CrewConstellation
│   │   ├── events/           # EventCard
│   │   ├── home/             # HomeHero, HomeFlagship, HomeWhatWeBuild, HomeClosing
│   │   ├── layout/           # Navbar, Footer, Wordmark
│   │   ├── media/            # MediaArchive (masonry + lightbox)
│   │   ├── projects/         # ProjectCard
│   │   └── team/             # BatchSelector, BatchHeading, TeamMemberCard, TeamBatchSkeleton
│   ├── content/              # Static copy & configuration files (see "Where to Edit Content")
│   └── lib/
│       ├── api.ts            # Typed fetch wrapper for all backend API routes
│       └── team.ts           # Pure helper for sorting and grouping /api/team batches
├── .env.example
├── package.json
└── tailwind.config.ts
```

## Prerequisites & Environment Variables

1. Ensure Node.js (v20+) is installed and the backend API is running (see `../backend/README.md`).
2. Copy `.env.example` to `.env.local` (`.env.local` is gitignored):

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:5000` | Base URL of the Express backend API |
| `NEXT_PUBLIC_SITE_URL` | Recommended | `http://localhost:3000` | Canonical origin used in `metadataBase`, `/sitemap.xml`, and `/robots.txt` |

## How to Run

Install dependencies inside `frontend/`:

```bash
npm install
```

Run in development mode (`http://localhost:3000`):

```bash
npm run dev
```

Build and run in production mode:

```bash
npm run build
npm start
```

Run ESLint checks:

```bash
npm run lint
```

## Where to Edit Content

- **Static page copy, headings, club email, tagline & social links:**
  - `src/content/site.ts` — club tagline, email (`iic@vssut.ac.in`), navigation labels, and social URLs (`Facebook`, `Instagram`, `LinkedIn`, `YouTube`).
  - `src/content/home.ts` — Hero text, VSLV statements, focus areas, and Closing callout.
  - `src/content/about.ts`, `projects.ts`, `events.ts`, `achievements.ts`, `media.ts`, `team.ts`, `contact.ts` — per-page headings and intro lines.
- **Database-backed content (Projects, Events, Achievements, Patents, Media Coverage, Team):**
  - Stored in PostgreSQL via Prisma and seeded from `../backend/data/*.json` (see `../backend/README.md`).
  - Referenced image files live under `public/images/` and are rendered via `src/components/common/SafeImage.tsx`.
- **Brand icons & Open Graph image:**
  - Favicon: `src/app/icon.png`
  - Open Graph share image: `public/images/brand/og-image.png`
  - Navbar/Footer logo mark: `public/images/brand/iic-logo.svg`
