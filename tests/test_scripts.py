import json
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import build  # noqa: E402
import release  # noqa: E402


def test_build_produces_valid_xpi(tmp_path):
    out = build.build(dist=tmp_path)
    with zipfile.ZipFile(out) as zf:
        manifest = json.loads(zf.read("manifest.json"))  # must sit at archive root
        assert out.name == f"thunderbird-filter-button-{manifest['version']}.xpi"
        assert set(build.manifest_paths(manifest)) <= set(zf.namelist())


def test_build_is_deterministic(tmp_path):
    assert build.build(tmp_path / "a").read_bytes() == build.build(tmp_path / "b").read_bytes()


def test_next_version():
    assert release.next_version("1.2.3", "patch") == "1.2.4"
    assert release.next_version("1.2.3", "minor") == "1.3.0"
    assert release.next_version("1.2.3", "major") == "2.0.0"
    assert release.next_version("1.2.3", "4.0.0") == "4.0.0"


def test_locales_have_same_keys():
    locales = build.SRC / "_locales"
    english = set(json.loads((locales / "en" / "messages.json").read_text()))
    for path in locales.glob("*/messages.json"):
        assert set(json.loads(path.read_text())) == english, path
