<p align="center"><img src="docs/images/banner.en.webp" alt="muse-talk" width="768"></p>

<p align="center">Ask Muse, and get a space where you talk with a character of your own. (Unofficial)</p>

<p align="center">
  English ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.es.md">Español</a>
</p>

<p align="center">Made by <a href="https://x.com/gyakuse">@gyakuse</a></p>

muse-talk is a template for a Muse space, and the instructions Muse's agent follows to build it. You say something, and the character answers, changing expression sentence by sentence.

<p align="center"><img src="docs/images/languages.webp" alt="The space in English, Japanese, Simplified Chinese, Korean and Spanish" width="768"></p>

- **Muse itself writes the replies.** It gets the character's personality, way of talking and memories. Each sentence comes with an emotion, and the face icon changes to match.
- **Muse draws the faces.** It makes ten expressions, such as happy, laughing, shy, surprised and sad, from one base image with its image generation, then looks at them and crops them.
- **The character speaks English, Simplified Chinese, Korean, Spanish or Japanese.** The page and the replies are in that language.
- **Voice works in Japanese for now.** A Japanese character answers aloud with [irodori-cpu](https://github.com/nyosegawa/irodori-cpu), in a voice made from your own recording or from a description, and you can talk to it by voice in the Android app. In the other languages you type, and the reply comes as text.
- **Ask Muse to change the look.** The default is a room by a window that turns from day to evening to night with the clock.

<p align="center"><img src="docs/images/wide.en.webp" alt="The space on a PC" width="768"></p>

## How to use it

Ask Muse like this. It clones or pulls first because Muse may read GitHub pages from an old cache.

```text
Clone https://github.com/nyosegawa/muse-talk (pull if it is already there), follow skills/muse-talk/SKILL.md, and make me a space to talk with a character.
Their name is Hal. They look like the attached picture. Cheerful and a little clumsy. They speak English.
```

Attach a picture of your character, and the faces are made from it. To try the sample character, say "use the sample character, Sakasegawa".

Muse makes the faces, shows them to you and builds the space. For a Japanese character it also installs irodori-cpu and its model (about 1.7 GB) and lets you choose a voice.

Later you can ask for things like these:

- "Make the background a seaside."
- "Redo the shy face."
- "Have Hal remember that my birthday is May 3."

You may not imitate another person's voice without their consent (the license of Irodori-TTS).

## How it works

```text
page ──talk──▶ spawnTask ──▶ Muse's agent (writes the reply as the character)
  ▲                            │ 1. saveReply: sentences and emotions
  │                            │ 2. speak-reply.py (Japanese only): makes each sentence's voice with
  │                            │    irodori-cpu serve, in shared/voice/ of the space's folder
  └── polling ◀────────────────┘
      changes the face and plays the voice sentence by sentence
```

In Japanese, a sentence whose voice is late is read in a spare voice, [chibi-tts](https://github.com/simulacra-inc/chibi-tts). irodori-cpu runs in the same VM as the agent and stops when the VM restarts, so opening the space after a while starts it again.

## Files

| Path | What it is |
|---|---|
| `skills/muse-talk/` | The instructions Muse's agent reads. `references/` covers the faces, the voice, the space and the look |
| `template/` | The space's template. `client/src/core/` is the conversation, voice, microphone and the page's words; `client/src/skin/` is the look |
| `scripts/speak-reply.py` | Makes a reply's voice |
| `scripts/fetch-chibi.py` | Puts the spare voice's models in the space's folder |
| `scripts/faces.py` | Crops the face icons: draws a grid to read positions from, and crops where it is told |
| `examples/sakasegawa/` | The sample character, Sakasegawa: her face icons and how they were made (in Japanese) |

## License

This is an unofficial project. It is not affiliated with, endorsed by or supported by Meta. Muse is a product of Meta.

The code is under the Apache License 2.0 ([LICENSE](LICENSE)). The models of irodori-cpu (Irodori-TTS), chibi-tts and chibi-asr have licenses of their own.
