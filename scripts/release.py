"""Bump the add-on version in src/manifest.json, commit and tag.

Usage: uv run scripts/release.py patch|minor|major|X.Y.Z
Then:  git push --follow-tags   (the tag triggers the GitHub release)
"""

import json
import re
import subprocess
import sys
from pathlib import Path

MANIFEST = Path(__file__).resolve().parent.parent / "src" / "manifest.json"


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True).stdout


def next_version(current, bump):
    if re.fullmatch(r"\d+\.\d+\.\d+", bump):
        return bump
    major, minor, patch = map(int, current.split("."))
    versions = {
        "major": f"{major + 1}.0.0",
        "minor": f"{major}.{minor + 1}.0",
        "patch": f"{major}.{minor}.{patch + 1}",
    }
    if bump not in versions:
        sys.exit(__doc__)
    return versions[bump]


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    if git("status", "--porcelain"):
        sys.exit("Working tree is not clean; commit or stash first.")
    text = MANIFEST.read_text(encoding="utf-8")
    current = json.loads(text)["version"]
    new = next_version(current, sys.argv[1])
    MANIFEST.write_text(text.replace(f'"version": "{current}"', f'"version": "{new}"', 1), encoding="utf-8")
    git("commit", "-am", f"Release v{new}")
    git("tag", "-a", f"v{new}", "-m", f"Release v{new}")
    print(f"Tagged v{new}. Publish with: git push --follow-tags")


if __name__ == "__main__":
    main()
