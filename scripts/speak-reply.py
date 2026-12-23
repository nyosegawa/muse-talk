#!/usr/bin/env python3
"""Speak a reply's sentences in Muse's VM, for the space.

irodori-cpu speaks for a Japanese character, and koneko-cpu for the others.
The space's privileged handler can run neither (it starts afresh for every
call, cannot see the user's files, and cannot reach 127.0.0.1). So the agent
that writes a reply runs this script: it keeps the engine's server running in
the VM, speaks each sentence in the character's voice, and writes
<space>/shared/voice/turn-<id>-<n>.wav for the handler to read. Each file is
written under another name and renamed, so the page never reads half a file.

  python3 speak-reply.py --config <space>/server/src/character.json --turn 12 \\
      --seg "happy:おかえり！" --seg "neutral:今日はどうだった？"
      Speaks the sentences in order and prints a JSON report.

  python3 speak-reply.py --config <space>/server/src/character.json --setup
      Starts the server with the character's voice (or restarts it with a new
      voice) and waits until it has spoken once. Run it when installing and after
      changing the voice, so that the first reply does not wait for it.

While the server starts, <space>/shared/voice/status.json says so. The page of a
Japanese character then reads that sentence with the spare voice.

Only the Python standard library is used.
"""
import argparse
import base64
import fcntl
import json
import os
import socket
import struct
import subprocess
import sys
import time
import urllib.error
import urllib.request
from collections.abc import Iterator
from pathlib import Path

HOME = Path.home()
WORK = Path(os.environ.get("MUSE_TALK_WORK", HOME / "muse-talk" / "run"))
KEEP_SECONDS = 24 * 60 * 60  # voice files older than this are removed
EMOTIONS = {"neutral", "happy", "laugh", "shy", "surprised", "sad", "angry", "thinking", "troubled", "sleepy"}


class Config:
    def __init__(self, path: Path):
        data = json.loads(path.read_text(encoding="utf-8"))
        self.voice = data["voice"]
        self.engine: Engine = Irodori(self) if data.get("language", "ja") == "ja" else Koneko(self)
        space = Path(os.environ.get("MUSE_TALK_SPACE", data["install"]["spaceDir"]))
        self.out = space / "shared" / "voice"


class Engine:
    """A speech server on a port of its own, started with the character's voice."""

    name: str
    port: int
    program: Path  # what has to be installed
    voice_file: Path
    first_words: str

    def command(self) -> list[str]:
        raise NotImplementedError

    @classmethod
    def ready(cls) -> bool:
        raise NotImplementedError

    def speak(self, segments: list[tuple[str, str]]) -> Iterator[tuple[bytes, int]]:
        """The PCM and its sample rate of each (emotion, sentence), in order, as soon as it is made."""
        raise NotImplementedError

    def post(self, path: str, body: dict):
        return urllib.request.urlopen(urllib.request.Request(
            f"http://127.0.0.1:{self.port}{path}",
            data=json.dumps(body, ensure_ascii=False).encode(),
            headers={"Content-Type": "application/json"},
        ), timeout=120)

    def started_with(self) -> list:
        return [self.name, str(self.voice_file), self.voice_file.stat().st_mtime, self.program.stat().st_mtime]


class Irodori(Engine):
    name = "irodori-cpu"
    port = int(os.environ.get("MUSE_TALK_PORT", "47124"))
    program = Path(os.environ.get("IRODORI_CPU", HOME / ".local" / "bin" / "irodori-cpu"))
    first_words = "準備できたよ。"

    def __init__(self, cfg: Config):
        voice = cfg.voice["irodori"]
        self.voice_file = Path(voice["voiceFile"])
        self.voice_name = self.voice_file.name.removesuffix(".voice.gguf").removesuffix(".gguf")
        self.model = voice.get("model", "irodori-tts-v5-mf")
        self.styles: dict[str, str] = cfg.voice.get("styleByEmotion", {})

    def command(self) -> list[str]:
        return [str(self.program), "serve", self.model, "--threads", "2", "--port", str(self.port),
                "--add-voice", f"{self.voice_name}={self.voice_file}"]

    @classmethod
    def ready(cls) -> bool:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{cls.port}/health", timeout=2) as res:
                return res.status == 200
        except (urllib.error.URLError, OSError):
            return False

    def speak(self, segments):
        for emotion, text in segments:
            body = {"input": text, "voice": self.voice_name, "seed": 1, "response_format": "pcm",
                    "codec_decoder": "fast-24k"}
            if style := self.styles.get(emotion):
                body["instructions"] = style
            with self.post("/v1/audio/speech", body) as res:
                yield res.read(), int(res.headers.get("X-Sample-Rate", "24000"))


class Koneko(Engine):
    name = "koneko-cpu"
    port = int(os.environ.get("MUSE_TALK_KONEKO_PORT", "47125"))
    home = Path(os.environ.get("KONEKO_CPU", HOME / "muse-talk-data" / "koneko-cpu"))
    program = home / "tools" / "serve.py"
    first_words = "OK."

    def __init__(self, cfg: Config):
        self.voice_file = Path(cfg.voice["koneko"]["voiceFile"])

    def command(self) -> list[str]:
        return [sys.executable, str(self.program), "--assets", str(self.home / "data"), "--threads", "2",
                "--steps", "2", "--port", str(self.port), "--add-voice", f"character={self.voice_file}"]

    @classmethod
    def ready(cls) -> bool:
        # It listens once the model is loaded. While it speaks, /health would wait for the end of that reply.
        try:
            socket.create_connection(("127.0.0.1", cls.port), timeout=2).close()
            return True
        except OSError:
            return False

    def speak(self, segments):
        # It refuses the whole reply for one sentence without a letter ("…"), which is silence here.
        texts = [text.replace("’", "'") for _, text in segments]
        spoken = [text for text in texts if any(c.isalnum() for c in text)]
        voices = self.reply(spoken) if spoken else iter(())
        for text in texts:
            yield next(voices) if text in spoken else (bytes(24000), 24000)

    def reply(self, texts: list[str]):
        # It makes the first sentence alone, for an early start, and the rest together.
        with self.post("/v1/audio/reply", {"input": texts, "voice": "character", "response_format": "pcm"}) as res:
            for line in res:
                part = json.loads(line)
                if "error" in part:
                    raise RuntimeError(part["error"])
                yield base64.b64decode(part["audio"]), part["sample_rate"]


def write_atomic(path: Path, data: bytes) -> None:
    tmp = path.with_name(f".{path.name}.part")
    tmp.write_bytes(data)
    os.replace(tmp, path)


def set_status(cfg: Config, state: str, message: str = "") -> None:
    cfg.out.mkdir(parents=True, exist_ok=True)
    body = {"state": state, "message": message, "at": time.strftime("%Y-%m-%dT%H:%M:%S%z")}
    write_atomic(cfg.out / "status.json", json.dumps(body, ensure_ascii=False).encode())


def running_with():
    """What the running server was started with, as this script wrote it down."""
    try:
        return json.loads((WORK / "serve.json").read_text())["with"]
    except (OSError, ValueError, KeyError):
        return None


def stop_server(engine: type[Engine]) -> None:
    if not engine.ready():
        return
    subprocess.run(["pkill", "-f", f"serve.* --port {engine.port}"], check=False)
    for _ in range(50):
        if not engine.ready():
            return
        time.sleep(0.2)


def ensure_server(cfg: Config) -> dict:
    """Make sure the server runs with the character's voice. Returns what it did."""
    engine = cfg.engine
    WORK.mkdir(parents=True, exist_ok=True)
    with open(WORK / "serve.lock", "w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)  # two replies at once start one server
        for path in (engine.program, engine.voice_file):
            if not path.exists():
                set_status(cfg, "error", f"{path} がない")
                sys.exit(f"{path} がありません。{engine.name} とキャラクターの声を用意してください。")
        if engine.ready() and running_with() == engine.started_with():
            # An earlier run may have been cut off while the server started,
            # leaving "starting" behind, which sends the page to the spare voice.
            set_status(cfg, "ready")
            return {"started": False, "startSec": 0.0}
        set_status(cfg, "starting", f"{engine.name} を起動している")
        # The VM has memory for one of the two models at a time.
        for each in (Irodori, Koneko):
            stop_server(each)
        started = time.monotonic()
        log = open(WORK / "serve.log", "ab")
        (WORK / "serve.json").write_text(json.dumps({"with": engine.started_with()}))
        proc = subprocess.Popen(engine.command(), stdout=log, stderr=log, stdin=subprocess.DEVNULL,
                                start_new_session=True)
        while time.monotonic() - started < 180:
            if engine.ready():
                set_status(cfg, "ready")
                return {"started": True, "startSec": round(time.monotonic() - started, 2)}
            if proc.poll() is not None:
                break
            time.sleep(0.5)
        set_status(cfg, "error", f"{engine.name} が起動しなかった")
        sys.exit(f"{engine.name} が起動しませんでした。{WORK / 'serve.log'} を見てください。")


def wav_bytes(pcm: bytes, rate: int) -> bytes:
    header = b"RIFF" + struct.pack("<I", 36 + len(pcm)) + b"WAVE"
    header += b"fmt " + struct.pack("<IHHIIHH", 16, 1, 1, rate, rate * 2, 2, 16)
    header += b"data" + struct.pack("<I", len(pcm))
    return header + pcm


def remove_old(cfg: Config) -> None:
    now = time.time()
    for path in cfg.out.glob("turn-*.wav"):
        try:
            if now - path.stat().st_mtime > KEEP_SECONDS:
                path.unlink()
        except OSError:
            pass


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--config", required=True, help="the space's server/src/character.json")
    parser.add_argument("--setup", action="store_true", help="only start the server and wait for it")
    parser.add_argument("--turn", type=int)
    parser.add_argument("--seg", action="append", default=[], help='"emotion:sentence", once per sentence, in order')
    args = parser.parse_args()
    cfg = Config(Path(args.config))
    os.umask(0o022)
    began = time.monotonic()
    server = ensure_server(cfg)
    if args.setup:
        # The first sentence after a start takes seconds longer; spend them now.
        list(cfg.engine.speak([("neutral", cfg.engine.first_words)]))
        print(json.dumps({"server": server}, ensure_ascii=False))
        return
    if args.turn is None or not args.seg:
        sys.exit("--turn と --seg を指定してください")
    cfg.out.mkdir(parents=True, exist_ok=True)
    segments = []
    for seg in args.seg:
        # "emotion:sentence"; a sentence with a colon of its own (10:30) and no
        # known emotion in front is read whole.
        emotion, sep, text = seg.partition(":")
        if not sep or emotion.strip() not in EMOTIONS or not text.strip():
            emotion, text = "neutral", seg
        segments.append((emotion.strip(), text.strip()))
    files = []
    asked = time.monotonic()
    for i, (pcm, rate) in enumerate(cfg.engine.speak(segments), start=1):
        name = f"turn-{args.turn}-{i}.wav"
        write_atomic(cfg.out / name, wav_bytes(pcm, rate))
        files.append({"name": name, "readySec": round(time.monotonic() - asked, 2),
                      "audioSec": round(len(pcm) / 2 / rate, 2)})
    remove_old(cfg)
    print(json.dumps({"server": server, "totalSec": round(time.monotonic() - began, 2), "files": files}, ensure_ascii=False))


if __name__ == "__main__":
    main()
