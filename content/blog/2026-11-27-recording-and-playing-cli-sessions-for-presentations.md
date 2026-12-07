---
uuid: b2e59996-980b-41d0-92d1-ab61a80c97da
title: Recording and Playing CLI Sessions for Presentations (Hackertyper Style)
description: Presenting in the terminal can go wrong quickly. In this blog post I show how to record the terminal and later play it back, while making it seem like a live terminal session.
date: 2026-11-27T11:51:00Z
published: false
content_tags:
  - asciinema
  - terminal
cover_image: /assets/claude-code-rec.png
cover_image_txt: A terminal showing a playback of a claude-code session (AI Generated using Nano Banana)
modified: 2026-12-07T15:39:08
created: 2026-11-27T12:29:00Z
aliases: []
syndication: []
cover_caption: ''
---

## Background

Recently I got the opportunity at work to present Claude Code to an audience of over 100 people during a 10 minute demo. My plan was to show the development of a small-ish feature, from a Jira ticket, to the planning stage, to the finished feature.

During such a presentation a lot can go wrong:

- The wifi cuts out and claude code does not work anymore
- Claude needs a lot more details or interprets the prompt differently than during the test runs
- Claude runs into a bug during the implementation, and takes time diagnosing and fixing it

I wanted to take all my available time to showcase claude, and not waste any precious time fighting claude into doing what I want.

## The solution

I had previously encountered [asciinema](https://asciinema.org/). It is a CLI tool, that allows you to record any terminal session and later play it back in the terminal or in a web based viewer. 

Using just the asciinema player I could have played back my whole demo, however this would not have the same _feel_ als doing it live. Unsurprisingly it feels like a prerecorded video.


## Hackertyper

Asciinema records to a plain-text file format called asciicast v3. It is basically a human readable list of JSON elements, that represent each the input and output in the terminal.

A asciicast v3 document might look something like this:

```json
{"version": 3, "term": {"cols": 80, "rows": 24, "type": "xterm-256color"}, "timestamp": 1504467315, "title": "Demo", "env": {"SHELL": "/bin/zsh"}}
[0.248, "o", "Hello\n"]
[1.001, "o", "Please type the word World:\n"]
[0.143, "i", "w"]
[0.001, "o", "w"]
[0.343, "i", "o"]
...
```

As you can see, the file records all terminal outputs `"o"` and terminal inputs `"i"` (inputs are what was typed by the user into the terminal).

By default, the inputs are discarded during playback, as the terminal always outputs it right back to display it. We can however use those inputs to make the playback feel much more like a live demo.

For this I created the `asciicast-hackertyper` script. It plays the cast file in the terminal, but instead of ignoring the inputs, it waits any time the playback encounters an input. The script resumes playback as soon as a keyboard key is pressed.

With this you are forced to type into the keyboard to advance the demo. But since the inputs and outputs are recorded, you do not have to write without any typos. You do not even have to press the correct keys at all. Any letter on the keypoard advances the player. This makes the whole playback feel like you type it in for real.
