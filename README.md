# Tim's Personal Website

> [tiim.ch](https://tiim.ch/)
> Powered by [sveltekit](https://kit.svelte.dev), markdown, and [IndieGo](https://github.com/Tiim/IndieGo), my project to join the indieweb.

## Content

Stored int the [content](/content/) folder:

- `assets`: contains images.
- `blog`: contains full blog posts, articles.
- `metadata`: contains special markdown files that are used in components on the site.
- `mf2`: notes, replies, likes and similar shortform non-exposed content.
- `projects`: projects, products, apps and scripts.
- `tags`: tags with extra descriptions.
- `comments`: comments from the old comment form, one folder per post. No new ones are added.
- `webmentions`: approved webmentions, one folder per post. Committed by the backend (see `docs/webmentions.md` in Tiim/backend) and shown below the post.

### Frontmatter

All frontmatter properties are optional unless marked as required.

The schemas in [`src/lib/frontmatter.js`](/src/lib/frontmatter.js), one per folder, are checked when the content is loaded. Wrong types and missing required fields fail the build with the file and field name, unknown fields only log a warning (except in `mf2/`). Drafts may leave out required fields. Add new fields to the schema and to `static/admin/config.yml`.

#### Core Properties (Used by the site)

```yml
---
# Basic metadata
uuid: # string, unique identifier for the item
title: # string, title shown as h1 (required for published blog/projects/pages)
published: # boolean, whether to show this item (default: false, always true for mf2/)
description: # string, short summary (used in meta tags and cards)
content_tags: # array<string>, list of tags
date: # date-time (iso), published date and time (required for published content, must include time after 2023-01-29)
modified: # date-time (iso), last modification date

# Display
section: # string, heading on the /projects page (projects only, required for published projects)
cover_image: # string, relative or absolute URL to image file
cover_image_txt: # string, caption/alt text for the cover image
links: # array<url>, links to show at the top of the page

# IndieWeb properties (for notes, replies, likes, reposts)
in_reply_to: # url or object, {url, name?, author?: {name}} - the post this is replying to
like_of: # url or object, {url, name?, content?} - the post this is a like of
repost_of: # url or object, {url, name?} - the post this is a repost/share of
rsvp: # string, RSVP response: "yes", "no", "maybe", or "interested"
syndication: # string or array<url>, syndication URLs where this is also published
photos: # array<url or {url, alt?}>, photos associated with this post
---
```

#### Additional Properties (Not used by site, may be used by other tools)

These properties are ignored by the site but may be used by Obsidian or other tools:

```yml
---
aliases: # array<string>, alternative names (Obsidian)
created: # date-time, creation date (Obsidian - site uses 'date' instead)
name: # string, alternative to 'title' in some mf2 posts
share: # boolean, sharing status (Obsidian)
raw_data: # object, micropub raw data
photo: # object, {url} - single photo, the site only shows 'photos'
---
```

#### Deprecated Properties

- `cover_caption` - use `cover_image_txt` instead
- `reply_to` - use `in_reply_to` instead

## Writing from the browser (CMS)

[Sveltia CMS](https://github.com/sveltia/sveltia-cms) runs at <https://tiim.ch/admin> (`static/admin/`). Saving an entry commits to `source`, which deploys the site, so keep `published` off until a post is ready.

- **Sign in with GitHub** uses the OAuth helper on backend.tiim.ch (`/cms/*`, see `docs/cms-auth.md` in Tiim/backend).
- **Sign in using access token** takes a fine-grained personal access token with _Contents: read and write_ on this repo only.

Collections and frontmatter fields are defined in `static/admin/config.yml`. Add a new frontmatter field there and to the schema in `src/lib/frontmatter.js`, or the CMS won't show it and the build warns about it.

The CMS covers blog posts, projects, pages, notes (`content/mf2/<year>/<month>/`), tag descriptions, the site text in `content/metadata/` and the JSON files in `content/` (h-card, images, social media). Notes are always public, so there is no draft state for them.

The contact page, the follow page and the homepage links come from **Site data → Contact & social media** (`content/socialmedia.json`). `icon` takes the name of any free Font Awesome icon; `vite-plugin-socialmedia.js` bundles only the ones in use.

## Developing

```bash
npm run dev
```

## Building

```bash
npm run build
npm run preview
```
