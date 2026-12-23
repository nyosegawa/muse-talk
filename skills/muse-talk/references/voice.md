# Making the voice

| The character speaks | Engine | Voice file | Fetches |
|---|---|---|---|
| Japanese | irodori-cpu | `/home/hatch/irodori/voices/<id>.voice.gguf` | 1.7 GB |
| another language | koneko-cpu | `/home/hatch/muse-talk-data/<id>/voice.json` | 1.6 GB; making the voice, 0.6 GB more; a voice in words, irodori-cpu's 1.7 GB too |

The sample, 逆瀬川ちゃん, has one voice in every language, ready in `/home/hatch/muse-talk/examples/sakasegawa/`:
`voice.gguf` for Japanese, `voice.zh.json` for Chinese, `voice.json` for the others. For her, do section 1 for the
engine, then section 4.

**A recording** must be the user's own voice, or the voice of someone who agreed: the models' licenses forbid imitating
a person without consent. Decline otherwise.

## 1. Set up the engine

For Japanese, and to design a voice in words, irodori-cpu. It has its own skill; clone it and follow its "1. Set up,
every time":

```sh
if [ -d /home/hatch/irodori-cpu/.git ]; then git -C /home/hatch/irodori-cpu pull -q --ff-only
else git clone -q --depth 1 https://github.com/nyosegawa/irodori-cpu /home/hatch/irodori-cpu; fi
```

Then read `/home/hatch/irodori-cpu/skills/irodori-cpu/SKILL.md` and set up as it says. For a Japanese character, also
fetch what muse-talk uses:

```sh
~/.local/bin/irodori-cpu pull irodori-tts-v5-mf fast-24k
```

For the other languages, koneko-cpu, into `/home/hatch/muse-talk-data/koneko-cpu/`:

```sh
python3 /home/hatch/muse-talk/scripts/fetch-koneko.py           # to speak with the sample's voice
python3 /home/hatch/muse-talk/scripts/fetch-koneko.py --clone   # to make a voice as well
```

## 2. A Japanese character's voice

Follow irodori-cpu's skill, "2. The voice" and "3. Making a voice to keep":

- **A recording**: make the voice file from it.
- **Words**: make candidates with `candidates.py --caption "<words>"`, give the user the files, and let them choose.
  You cannot hear them.
- Keep the chosen voice as `/home/hatch/irodori/voices/<id>.voice.gguf`, with its line in `voices/notes.md`.

## 3. The voice of a character of another language

koneko-cpu takes a voice from a recording and its exact words. The recording may be in another language than the
character's: a voice made from Japanese speaks the other languages.

1. **Get a recording** of one person, 10 to 20 seconds, as WAV.
   - *From the user*: ask for the words spoken in it. Best is a recording in the character's language.
   - *From words*: koneko-cpu cannot design a voice, so design it with irodori-cpu as in section 2, up to the voice file
     the user chose. Then record a line with it:

     ```sh
     ~/.local/bin/irodori-cpu say irodori-tts-v5-mf --voice /home/hatch/irodori/voices/<id>.voice.gguf --threads 2 \
       --text "はじめまして。今日からあなたのお手伝いをすることになりました。予定の確認やメールの下書き、ちょっとした調べ物などで気軽に頼んでくださいね。" \
       -o /home/hatch/muse-talk-data/<id>/recording.wav
     ```
2. **Make the voice**, in `/home/hatch/muse-talk-data/koneko-cpu/`:

   ```sh
   python3 tools/clone.py /home/hatch/muse-talk-data/<id>/recording.wav --weights data/voice.bin --prompt-seconds 10 \
     --transcript "<the words in the recording>" --output /home/hatch/muse-talk-data/<id>/voice.json
   ```

   For a Chinese character and a recording that is not in Chinese, add
   `--read-like ChineseNewsCctv --voices data/cpp/default/voices.json`. Without it the Chinese cannot be understood.
3. **Let the user hear it**, saying two sentences in the character's language:

   ```sh
   python3 tools/generate.py --assets data --voice-file /home/hatch/muse-talk-data/<id>/voice.json --threads 2 --steps 2 \
     --text "<a glad sentence>" --wav /home/hatch/muse-talk-data/<id>/try-1.wav \
     --text "<a calm sentence>" --wav /home/hatch/muse-talk-data/<id>/try-2.wav --output /home/hatch/muse-talk-data/<id>/try.json
   ```

Stop any `irodori-cpu serve` first if memory is short.

## 4. Use it

Write the path into the space's `server/src/character.json`, as `voice.irodori.voiceFile` for Japanese or
`voice.koneko.voiceFile` for another language, then (re)start the server:

```sh
python3 /home/hatch/muse-talk/scripts/speak-reply.py --config <space>/server/src/character.json --setup
```

`speak-reply.py` restarts the server by itself when the voice file changes, but `--setup` does it now, so that the next
reply does not wait for it.

For Japanese only: `voice.styleByEmotion` sets how each emotion is spoken (irodori-cpu's `instructions`). Change the
words if the user finds an emotion overdone or too flat. The spare voice (chibi-tts) has two voices, `mio` and `yamato`,
and sounds like another person; choose `voice.chibi.voice` by asking the user which is closer; `mio` is the default.
koneko-cpu speaks every emotion alike.
