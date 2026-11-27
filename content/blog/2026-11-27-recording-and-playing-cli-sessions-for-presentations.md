---
uuid: b2e59996-980b-41d0-92d1-ab61a80c97da
title: Recording and Playing CLI Sessions for Presentations
description: Presenting in the terminal can go wrong quickly. In this blog post I show how to record the terminal and later play it back, while making it seem like a live terminal session.
date: 2026-11-27T11:51:00Z
published: false
content_tags:
  - asciinema
  - terminal
cover_image: /assets/claude-code-rec.png
cover_image_txt: A terminal showing a playback of a claude-code session (AI Generated using Nano Banana)
modified: 2026-11-27T13:30:34
created: 2026-11-27T12:29:00Z
aliases: []
syndication: []
cover_caption: ''
---

Recently I got the opportunity at work to present Claude code to an audience of over 100 people during a 10 minute demo. My plan was to show the development of a small-ish feature, from a Jira ticket, to the planning stage, to the finished feature.

During such a presentation a lot can go wrong:

- The wifi cuts out and claude code does not work anymore
- Claude needs a lot more details or interprets the feature differently than during the test runs
- Claude implements the feature with a bug and can't solve it quickly

Since the demo was fixed to 10 minutes, I would not have had the time to troubleshoot live on stage, so everything had to work just as during my tests.
