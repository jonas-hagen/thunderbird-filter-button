# thunderbird-filter-button

A Thunderbird add-on (128 ESR+) that adds a **Run filters** button to the Mail
toolbar. The button opens a popup that lists the message filters of the current
account and runs them on the folder that is open.

## Development

Requirements: [uv](https://docs.astral.sh/uv/). No Node.js is needed.

```sh
uv sync                   # create .venv (only dev dependency: pytest)
uv run pytest             # run the tests
uv run scripts/build.py   # build dist/thunderbird-filter-button-<version>.xpi
```

### Try it in Thunderbird

* **Temporary (to try changes):** *Tools → Developer Tools → Debug Add-ons →
  Load Temporary Add-on…* and pick `src/manifest.json`. Press *Reload* after
  you change the code.
* **Install the built XPI:** *Tools → Add-ons and Themes → ⚙ → Install Add-on
  From File…* and pick the file in `dist/`.

To place the button: right-click the toolbar → *Customize…* → drag
**Filters** into the Mail toolbar.

## Releasing

The version is stored only in `src/manifest.json`.

```sh
uv run scripts/release.py patch      # or: minor / major / 1.2.3
git push --follow-tags
```

The script bumps the version, commits and creates the tag `vX.Y.Z`. Pushing
the tag starts `.github/workflows/release.yml`. The workflow checks that the
tag matches the manifest version, runs the tests, builds the XPI and publishes
a GitHub Release with the XPI attached.

Every push and pull request runs `.github/workflows/ci.yml`. It runs the tests
and uploads the XPI as a build artifact.
