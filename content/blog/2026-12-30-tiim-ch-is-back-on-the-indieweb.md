---
uuid: "5c1f5f92-5bef-484c-a4cb-437598772fd7"
title: tiim.ch is back on the IndieWeb
description: My website can send, receive and display webmentions again. How webmentions work, why they were gone for a while, and how I recovered old ones from force-pushed commits.
date: 2026-12-29T23:10:00Z
modified: 2026-12-29T23:10:00Z
published: false
content_tags:
  - indieweb
  - webmentions
  - mf2
  - tiim.ch
  - go
  - indiego
---

Four years ago I wrote about [IndieWebifying my website](/blog/2022-12-indiewebifying-my-website-part-1). After that, the part of it that talked to other websites slowly fell apart, until nothing was left of it. This month I rebuilt it: tiim.ch can send, receive and display [webmentions](https://indieweb.org/Webmention) again.

## What are webmentions?

A webmention is a small notification from one website to another: "this page of mine links to that page of yours". The receiving website can then show the link as a comment, a like or a repost. The content stays on the website of the person who wrote it.

If I write a reply to your blog post, this happens:

1. I publish the reply on my website, with a link to your post.
2. My server looks for the webmention endpoint of your post. It is advertised in the HTML (or in an HTTP header):

   ```html
   <link rel="webmention" href="https://example.com/webmention" />
   ```

3. My server sends a POST request with two URLs to that endpoint: the `source` (my reply) and the `target` (your post).
4. Your server fetches my reply and checks that it really links to your post.

To find out what kind of link it is, the receiver can read the [microformats](https://microformats.org/wiki/h-entry) on the source page. These are CSS classes with a defined meaning. A like, for example, is a link with the class `u-like-of`:

```html
<div class="h-entry">
  Liked
  <a class="u-like-of" href="https://tiim.ch/blog/2022-06-use-rss">this post</a>
</div>
```

### Sending me a webmention

Write something on your own website and link to one of my posts. If your website supports webmentions, you are done.

If it doesn't, you can paste the URL of your page into the form below any post on this site. Or do it from the terminal:

```bash
curl https://backend.tiim.ch/webmention \
  -d source=https://example.com/my-reply \
  -d target=https://tiim.ch/blog/2022-06-use-rss
```

To receive webmentions without running your own server, have a look at [webmention.io](https://webmention.io/).

## Shutting down comments.tiim.ch

The old setup ran on [IndieGo](/projects/indiego), my first Go project. It started as [a comment API for this website](/blog/2022-07-12-first-go-project-commenting-api) and ran on comments.tiim.ch. Over time it learned to handle webmentions, IndieAuth and Micropub.

In October 2025 I removed the comment form and the list of comments and webmentions from the website, and IndieGo is no longer running.

I did forget one thing: my pages still advertised the endpoints on comments.tiim.ch. Any webmention sent to me after the server was gone went nowhere. I only removed those links this December. Advertising no endpoint is better than advertising a dead one.

## Building backend.tiim.ch

I now have a new backend for my personal tools, also written in Go, and webmentions became a part of it.

When a webmention arrives, the backend stores it in a SQLite database, checks that the source links to my post and reads the microformats. I get a push notification and can approve or reject it.

What I like most is what happens next. The backend commits every approved webmention as a markdown file to [the repository of this website](https://github.com/Tiim/Tiim.github.io):

```markdown
---
source: https://www.jvt.me/mf2/2022/11/oatm9/
target: https://tiim.ch/blog/2022-06-use-rss
type: like
author:
  name: Jamie Tanna
  url: https://www.jvt.me
published: "2022-11-13T07:40:00Z"
---
```

With IndieGo, the website had to load the comments from the server. Now the webmentions live next to my posts, and the website doesn't need the backend to build or to show them. If I shut down this server one day too, the approved webmentions stay.

## Sending webmentions

This website is static, so it can't send anything itself. IndieGo solved this by polling my RSS feed. The new backend uses a file made for this purpose: every build of the website generates a [manifest](/webmention-manifest.json) that lists all posts, a hash of their content and the links in them.

After each deployment, the backend compares the new manifest with the last one. If a post is new or its hash changed, it sends webmentions to the linked pages. When I remove a link or delete a post, the linked page gets one last webmention, so it can remove the mention on its side.

I wrote [a note full of links](/mf2/2026/12/wmrcks) to test this against [webmention.rocks](https://webmention.rocks/), a test suite for webmention implementations.

## Recovering the old webmentions

That left the webmentions I had received between 2022 and 2025. They were stored in the database of IndieGo, but they had also been embedded in the pages of this website at build time.

Those pages were long gone too, or so I thought. This website is hosted on GitHub Pages, and each deployment force-pushes the `master` branch, which removes the previous build from the history. But GitHub keeps the overwritten commits, and the activity log of the repository still lists their hashes. With a hash, you can fetch the commit.

I let Claude Code do the digging. It fetched the old builds and extracted the embedded data from 85 of them, from June 2022 to October 2025. It found 20 webmentions:

- 13 from other people, of which 8 were likes and reposts on Twitter, forwarded by [Bridgy](https://brid.gy/)
- 5 from my own posts linking to each other
- 2 from tests with webmention.rocks

The old data did not include everything, for example the author photos were missing. But if the source page is still online, the data doesn't have to be recovered at all. The webmention can simply be sent again, and the backend fetches everything from the source.

The first three are back: two likes from [Jamie Tanna](https://www.jvt.me/), whose blog got me into the IndieWeb in the first place, and one from [Marty McGuire](https://martymcgui.re/).

> [!WARNING]
> This also means that a force push does not reliably delete anything from GitHub. If you ever push a password or a token by accident, revoke it. Overwriting the commit is not enough.

## Displaying them

Approved webmentions now show up in a "Responses" section below each post. Likes, reposts and bookmarks are a row of avatars, while replies and mentions are shown with their text. You can see it below [my post about RSS](/blog/2022-06-use-rss).

The text comes from other people's websites, so I don't trust it. It is always shown as plain text and never as HTML, and a broken file is skipped instead of failing the build.

## Try it out

If you have a website, write a reply to this post and send me a webmention. I would love to see the section below fill up 😃
