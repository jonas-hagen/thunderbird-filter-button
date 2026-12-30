"""Build dist/thunderbird-filter-button-<version>.xpi from src/.

Usage: uv run scripts/build.py

An XPI is a zip of src/. Timestamps are fixed and files sorted so the same
sources always give a byte-identical XPI.
"""

import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
FILE_SUFFIXES = (".js", ".json", ".html", ".css", ".svg", ".png")


def manifest_paths(value):
    """All strings in the manifest that look like file paths."""
    if isinstance(value, dict):
        value = list(value.values())
    if isinstance(value, list):
        return [p for v in value for p in manifest_paths(v)]
    return [value] if isinstance(value, str) and value.endswith(FILE_SUFFIXES) else []


def build(dist=ROOT / "dist"):
    manifest = json.loads((SRC / "manifest.json").read_text(encoding="utf-8"))
    missing = [p for p in manifest_paths(manifest) if not (SRC / p).is_file()]
    if missing:
        sys.exit(f"manifest.json references missing files: {', '.join(missing)}")

    dist.mkdir(parents=True, exist_ok=True)
    out = dist / f"thunderbird-filter-button-{manifest['version']}.xpi"
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in sorted(SRC.rglob("*")):
            if path.is_file() and not path.name.startswith("."):
                info = zipfile.ZipInfo(path.relative_to(SRC).as_posix(), (1980, 1, 1, 0, 0, 0))
                zf.writestr(info, path.read_bytes(), zipfile.ZIP_DEFLATED)
    return out


if __name__ == "__main__":
    print(build().relative_to(ROOT))
