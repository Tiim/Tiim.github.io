---
uuid: b2e59996-980b-41d0-92d1-ab61a80c97da
title: Recording and Playing CLI Sessions for Presentations (Hackertyper Style)
description: Presenting in the terminal can go wrong quickly. In this blog post I show how to record the terminal and later play it back, while making it seem like a live terminal session.
date: 2026-11-27T11:51:00Z
published: false
content_tags:
  - asciinema
  - terminal
  - claude
cover_image: /assets/claude-code-rec.png
cover_image_txt: A terminal showing a playback of a claude-code session (AI Generated using Nano Banana)
modified: 2026-12-11T13:54:05
created: 2026-11-27T12:29:00Z
aliases: []
syndication: []
cover_caption: ''
---

## Background

Recently I got the opportunity at work to present Claude Code to an audience of over 150 people during a 10 minute demo. My plan was to show the development of a small-ish feature, from a Jira ticket, to the planning stage, to the finished feature.

I could have presented the demo, but a lot of things can go wrong:

- The wifi is too unreliable ([WiFi At Conferences Problem](https://www.joelonsoftware.com/2009/10/08/the-wifi-at-conferences-problem/))
- Claude "decides" to implement the feature differently than during the test run
- Claude runs into a bug during the implementation, and takes time diagnosing and fixing it

I wanted to take all my available time to showcase, and talk about agentic software engineering, and not waste any precious focus and time fighting claude into doing what I planned.

## Recording vs. Live

When demoing live is not an option, people usually fall back to a screen recording. This can be fine, but for my demo this would have taken away the feeling of a live demo. Talking while a recorded terminal is playing behind me on the screen just does not have the same impact, as when I am standing behind my laptop and type stuff on the keyboard.

So I somehow needed a solution that behaved like a recording. Everything should pre-recorded so nothing can go wrong, but still feel like a live demo.

## Recording with Asciinema

I had previously encountered [asciinema](https://asciinema.org/). It is a CLI tool, that allows you to record any terminal session and later play it back in the terminal or in a web based viewer. 

Asciinema records to a file in the [asciicast v3](https://docs.asciinema.org/manual/asciicast/v3/) format. 
Asciicast v3 is a file format based on [JSONLines](https://jsonlines.org/), so a newline separated list of JSON objects.

An asciicast file captured with `asciinema record --capture-input output.cast` might look something like this:

```json
{"version": 3, "term": {"cols": 80, "rows": 24, "type": "xterm-256color"}, "timestamp": 1504467315, "title": "Demo", "env": {"SHELL": "/bin/zsh"}}
[0.248, "o", "Hello\n"]
[1.001, "o", "Please type the word World:\n"]
[0.143, "i", "w"]
[0.001, "o", "w"]
[0.343, "i", "o"]
...
```

The exact structure of the asciicast format is not important, but you can see there are entries with an "o" as the second array element, and entries with an "i".

When playing an acsiicast file back, asciinema prints all "o" (output) elements, with a delay as specified by the first element. The "i" (input) elements are ignored.


## Hackertyper

The input elements capture what the user typed into the terminal. The content of it is not interesting, since the terminal usually prints the content right back and therefore the same characters alre also present as output.

By default, the inputs are discarded during playback, as the terminal always outputs it right back to display it. We can however use those inputs to make the playback feel much more like a live demo.

For this I created the `asciicast-hackertyper` script. It plays the cast file in the terminal, but instead of ignoring the inputs, it waits any time the playback encounters an input. The script resumes playback as soon as a keyboard key is pressed.

With this you are forced to type into the keyboard to advance the demo. But since the inputs and outputs are recorded, you do not have to write without any typos. You do not even have to press the correct keys at all. Any letter on the keypoard advances the player. This makes the whole playback feel like you type it in for real.
