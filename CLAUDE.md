# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal website/blog built with SvelteKit that supports IndieWeb protocols. The site is a static site generator that processes markdown content and deploys to GitHub Pages at tiim.ch.

## Common Commands

### Development

```bash
npm run dev          # Start dev server (copies assets and runs vite dev)
npm run build        # Production build (copies assets and runs vite build)
npm run preview      # Preview production build
```

### Code Quality

```bash
npm run lint         # Run prettier check and eslint
npm run lint:ci      # Same, but skips markdown in content/ (used by the deploy)
npm run format       # Format code with prettier
```

### Deployment

- Main branch: `source` (development branch)
- Deploy branch: `master` (GitHub Pages)
- Deployment is automated via GitHub Actions on push to `source` branch

## Architecture

### Content System

The content system is the core of the site, loading and processing markdown files from the `content/` directory:

- **Content loader** (`src/lib/content.js`): `getContent()` function loads all markdown content into memory at build time and caches it (except in dev mode). Returns a unified content object with:
  - `allBlogPosts`, `pages`, `projects`, `notes` - categorized content arrays
  - `allContent` - all of the above in one array, newest first
  - `contentMap` - slug-to-content lookup map
  - `tags` - all used tags, with their description from content/tags/ if there is one
  - `tagsMap` - tag-to-posts mapping (blog posts, projects and notes)
  - `meta` - content/metadata/ entries by name (`about`, `footer`, `index`)
  - `mf2` - h-card properties from content/mf2.json
  - `queryContent(slug)` - helper to get content by slug, throws a 404 if there is none

- **Markdown processor** (`src/lib/markdown.js`): `process(fileName)` converts markdown files using a unified/remark/rehype pipeline:
  - Parses frontmatter (YAML) and validates it with `src/lib/frontmatter.js`
  - Custom remark plugins: rootRelativeLink, highlight
  - Custom rehype plugins: callout, mermaid
  - Adds external link attributes (nofollow, noopener, noreferrer)
  - Generates microformats2 markup for replies, likes, reposts, RSVPs and syndication links

- **Frontmatter schemas** (`src/lib/frontmatter.js`): one zod schema per content folder, checked at load time. Also enforces the date+time requirement for posts after 2023-01-29. Add new frontmatter fields there and in `static/admin/config.yml`. Server only, don't import it in client code

### Content Structure

Content is organized by type in `content/` folder:

- `blog/` - Full blog posts/articles (type: "article")
- `projects/` - Project descriptions (type: "article")
- `pages/` - Standalone pages (e.g., uses, links; type: "article")
- `mf2/` - Short-form IndieWeb content: notes, replies, likes, reposts (auto-published, type determined by frontmatter)
- `metadata/` - Special markdown for site components (footer, about, index) with mf2 variable substitution
- `tags/` - Tag descriptions
- `comments/<post slug>/<id>.md` - Archived comments from the comment form the site had until 2025, as plain text escaped as markdown (`name`, `date` and `reply_to`, the id of the parent comment)
- `webmentions/<post slug>/` - Approved webmentions, committed by backend.tiim.ch. Don't edit them by hand
- `assets/` - Images (copied to static/assets/ on build)
- `mf2.json`, `links.json`, `socialmedia.json` - Site data: h-card, feed image, social media links

### Frontmatter Fields

All content supports these frontmatter fields:

- `uuid`, `title`, `published` (boolean, default false except mf2), `description`, `content_tags` (array)
- `date` (required for published content, must include time after 2023-01-29), `modified`
- `cover_image`, `cover_image_txt`, `links` (array of URLs or markdown links shown at top)
- IndieWeb: `in_reply_to`, `like_of`, `repost_of`, `rsvp`, `syndication`, `photos`

### Routing

SvelteKit file-based routing in `src/routes/`:

- `/` - Homepage
- `/blog`, `/projects`, `/mf2`, `/tags` - Listing pages
- `/blog/[slug]` - Blog posts from content/blog/
- `/projects/[slug]` - Projects from content/projects/
- `/pages/[page_slug]` - Pages from content/pages/
- `/mf2/[...slug]` - Notes from content/mf2/ (supports nested paths)
- `/tags/[slug]` - Posts with a tag
- `/search` - Full text search in the browser with MiniSearch (`src/lib/search.js`)
- `/search-index.json` - Text of all published content, loaded by `/search`
- `/contact`, `/follow` - Static pages using content/socialmedia.json
- `/blog/rss.xml` - RSS feed for blog
- `/full-rss.xml` - Full RSS feed (all content)
- `/404` - Prerendered to `404.html`, which GitHub Pages serves for unknown URLs. `+error.svelte` shows the same content for errors in dev and during client-side navigation
- `/webmention-manifest.json` - Outgoing links per post, used by backend.tiim.ch to send webmentions

Content pages use `+page.server.js`, and the feeds and manifest `+server.js`, to load content via `getContent()` at build time.

Dynamic routes export `entries()`, so all published content is prerendered even if nothing links to it.

### Custom Markdown Plugins

Located in `src/lib/markdown/`:

- `remarkRootRelativeLink.js` - Resolves relative markdown links against the site root (`foo/bar` → `/foo/bar`)
- `remarkHighlight.js` - Turns `==text==` into `<mark>`
- `rehypeCallout.js` - Custom callout/admonition blocks
- `rehypeMermaid.js` - Prepares mermaid code blocks for client-side rendering
- `extractAbstract.js` - Extracts the first paragraph as summary

Internal links stay root-relative in pages, so the build fails if one is broken. `absoluteHtml.js` makes them absolute for the RSS feeds and the webmention manifest.

### Configuration

- **Vite aliases**: `$content` → `./content`, `@` → `src`
- **Import alias**: `#lib/*` → `./src/lib/*` (subpath import in `package.json`, needs file extensions)
- **SvelteKit config**: passed to `sveltekit()` in `vite.config.js`, using `@sveltejs/adapter-static` with prerendering
- **Dev server**: Allows reading from `content/` directory
- **SVG plugin**: Processes SVG imports with optimization
- **Social media plugin** (`vite-plugin-socialmedia.js`): Provides content/socialmedia.json with Font Awesome icons as `virtual:socialmedia`
- **CMS**: Sveltia CMS at `/admin`; new frontmatter fields must also be added to `static/admin/config.yml`

### IndieWeb Integration

The site implements IndieWeb standards:

- Microformats2 markup automatically added based on frontmatter
- Post type discovery algorithm (rsvp > reply > repost > like > photo > note)
- Webmentions are received and sent by backend.tiim.ch (endpoint linked in `src/app.html`). Received ones are loaded by `src/lib/webmentions.server.js` as `post.webmentions` and shown by `src/lib/Webmentions.svelte`. They are untrusted: the text is never rendered as HTML and invalid files are skipped instead of failing the build. The archived comments are loaded by `src/lib/comments.server.js` as `post.comments` and shown in the same section, also only as text. `src/lib/WebmentionForm.svelte` on every content page lets visitors submit one by hand
- Variable substitution in metadata files for h-card properties

## Development Notes

- Always set `modified` in the frontmatter to the current date and time (UTC, e.g. `2026-12-26T18:00:00Z`) when changing a file in `content/`, even for small fixes like typos. Add the field after `date` if it is missing
- Content is cached in production but reloaded on each request in dev mode
- Assets are copied from content/assets/ to static/assets/ by the dev/build scripts; restart the dev server after adding one
- Unpublished content is skipped in production but shown in dev mode
