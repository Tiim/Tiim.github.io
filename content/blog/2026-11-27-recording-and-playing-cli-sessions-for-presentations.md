---
uuid: b2e59996-980b-41d0-92d1-ab61a80c97da
title: Recording and Playing Terminal Sessions for Presentations (Hackertyper Style)
description: Presenting in the terminal can go wrong quickly. In this blog post I show how to record the terminal and later play it back, while making it look like a live terminal session.
date: 2026-12-13T20:12:00Z
published: true
content_tags:
  - asciinema
  - terminal
  - claude
cover_image: /assets/claude-code-rec.png
cover_image_txt: A terminal showing a playback of a Claude Code session (AI Generated using Nano Banana)
modified: 2026-12-13T21:12:34
created: 2026-11-27T12:29:00Z
---

## Background

Recently I got the opportunity at work to present Claude Code to an audience of over 150 people during a 10-minute demo. My plan was to show the development of a small-ish feature, from a Jira ticket, through the planning stage, to the finished feature.

I could have presented the demo live, but a lot of things could have gone wrong:

- The WiFi is too unreliable ([WiFi At Conferences Problem](https://www.joelonsoftware.com/2009/10/08/the-wifi-at-conferences-problem/))
- Claude "decides" to implement the feature differently than during the test run
- Claude runs into a bug during the implementation, and takes time diagnosing and fixing it

I wanted to take all my available time to showcase and talk about agentic software engineering, and not waste any precious focus and time fighting Claude into doing what I planned.

## Recording vs. Live

When demoing live is not an option, people usually fall back to a screen recording. Playing a video can be fine, but for my presentation this would have taken away the feeling of a live demo. Talking while a recorded terminal is playing behind me on the screen just does not have the same impact as when I am standing behind my laptop and type stuff on the keyboard.

So I somehow needed a solution that behaved like a recording. Everything should be pre-recorded so nothing can go wrong, but still feel like a live demo.

I imagined something like [hackertyper.net,](https://hackertyper.net/) where mashing any key types out convincing code and makes it look like the person is exceptionally quick and precise at typing.

## Recording with Asciinema

I had previously encountered [asciinema](https://asciinema.org/). It is a CLI tool that allows you to record any terminal session and later play it back in the terminal or in a web-based viewer.

In contrast to a screen capture, asciinema records to a text file in the [asciicast v3](https://docs.asciinema.org/manual/asciicast/v3/) format.
Asciicast v3 is a file format based on [JSONLines](https://jsonlines.org/), i.e. a newline-separated list of JSON objects.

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

When playing an asciicast file back, asciinema basically pipes the content of all "o" (output) elements to the standard out. The "i" (input) elements are ignored.

We can however use the input elements to give the feeling of the user typing, by pausing on every input element and waiting for any keystroke before continuing.

## Hackertyper

I created [asciinema-hackertyper](https://github.com/Tiim/asciinema-hackertyper), a Python script that does exactly this. It reads an asciicast file (recorded with `--capture-input` and plays it back as usual, but every time it encounters an input element, it waits for a key press.

So during my presentation, I can just mash the keyboard and the audience sees exactly what I typed during the recording. 

While practicing for my demo, I also added some utility features like jumping to a [marker](https://docs.asciinema.org/manual/cli/markers/), speeding up playback and jumping back 5 seconds.

I successfully used the script to present my recorded Claude Code demo without any hiccups.

If you ever give a terminal-heavy demo, give asciinema and [asciinema-hackertyper\](https://github.com/Tiim/asciinema-hackertyper) a try.
