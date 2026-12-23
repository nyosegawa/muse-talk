#!/usr/bin/env python3
"""Install koneko-cpu, which speaks for a character of another language than Japanese.

  python3 fetch-koneko.py            what is needed to speak (1.3 GB)
  python3 fetch-koneko.py --clone    and to make a voice from a recording (0.6 GB more)

It puts the latest release in ~/muse-talk-data/koneko-cpu, checked against its SHA256SUMS, and
runs its tools/setup.py, which fetches the model into ~/muse-talk-data/koneko-cpu/data. Run it
again to update or to add --clone: what is there already is not fetched again.
Only the Python standard library is used.
"""
import argparse
import hashlib
import os
import platform
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request
from pathlib import Path

RELEASE = "https://github.com/nyosegawa/koneko-cpu/releases/latest/download/"
HOME = Path(os.environ.get("KONEKO_CPU", Path.home() / "muse-talk-data" / "koneko-cpu"))


def archive_name() -> str:
    system = {"Linux": "linux", "Darwin": "macos"}.get(platform.system())
    machine = {"x86_64": "x64", "aarch64": "arm64", "arm64": "arm64"}.get(platform.machine())
    return f"koneko-cpu-{system}-{machine}.tar.gz"


def fetch(name: str) -> bytes:
    with urllib.request.urlopen(RELEASE + name, timeout=120) as res:
        return res.read()


def install_program() -> None:
    name = archive_name()
    sums = dict(reversed(line.split()) for line in fetch("SHA256SUMS").decode().splitlines())
    if name not in sums:
        sys.exit(f"there is no {name} in the release")
    installed = HOME / ".release"
    if installed.exists() and installed.read_text() == sums[name]:
        return
    data = fetch(name)
    if hashlib.sha256(data).hexdigest() != sums[name]:
        sys.exit(f"{name}: wrong hash")
    HOME.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=HOME) as tmp:
        archive = Path(tmp) / name
        archive.write_bytes(data)
        with tarfile.open(archive) as tar:
            tar.extractall(tmp, filter="data")
        for new in (Path(tmp) / "koneko-cpu").iterdir():
            old = HOME / new.name
            if old.is_dir():
                shutil.rmtree(old)
            os.replace(new, old)
    installed.write_text(sums[name])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--clone", action="store_true", help="also fetch what makes a voice from a recording")
    args = parser.parse_args()
    install_program()
    extra = ["--clone", "--voices"] if args.clone else []
    sys.exit(subprocess.run([sys.executable, "tools/setup.py", "data", *extra], cwd=HOME).returncode)


if __name__ == "__main__":
    main()
