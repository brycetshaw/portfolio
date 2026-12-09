# portfolio

Source for [portfolio.skeenahub.ca](https://portfolio.skeenahub.ca): an about page, project write-ups, a photo gallery and my resume.

Astro (static output) with React islands for the theme toggle and photo viewer, served by nginx from my homelab.

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # astro check + static build into dist/
```

## Content

| What | Where |
|---|---|
| Project write-ups | `src/content/projects/*.mdx` (frontmatter schema in `src/content.config.ts`). ` ```mermaid ` blocks render as diagrams. |
| Photos | `src/assets/photos/` + `src/data/photos.json` (order, alt text, captions) |
| Resume | `src/data/resume.md` |
| Links | `src/data/site.ts` |

### Adding photos

```bash
npm run photos -- /path/to/folder
```

New files are resized to a 2560 px long edge with metadata (EXIF, GPS) stripped, then appended to
`src/data/photos.json`. Fill in their `alt` text and reorder the list as you like. Files listed in
`src/data/photos-ignore.json` are skipped, and exact duplicates are skipped automatically. The build
makes WebP thumbnails and viewer-sized images from these.

## Deploy

1. Push to `main` → GitHub Actions builds `ghcr.io/brycetshaw/portfolio:latest`.
2. Tag `vX.Y.Z` → `:X.Y.Z`.
3. Bump the tag in `stacks/portfolio/compose.yaml` in the homelab repo; Komodo redeploys it, and Cloudflare Tunnel serves it.

Hashed assets under `/_astro/` are cached for a year. Everything else is `no-cache`, so a deploy shows up straight away.
