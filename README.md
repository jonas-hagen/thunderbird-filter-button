# thunderbird-filter-button

A Thunderbird add-on (128 ESR and later) that adds a **Filters** button to the
Mail toolbar. Clicking it lists the enabled message filters of the current
account that have *Manually run* ticked. Pick one to run it on the open folder, or pick **All filters**. These
are Thunderbird's own filters (*Tools → Message Filters*); the add-on only
runs them.

Install the `.xpi` from the
[latest release](https://github.com/jonas-hagen/thunderbird-filter-button/releases/latest):
☰ → *Add-ons and Themes* → ⚙ → *Install Add-on From File…*. The **Filters**
button is added to the Mail toolbar automatically; to move or remove it,
right-click the toolbar → *Customize…*.

### How it works

Thunderbird's WebExtension API has no access to message filters, so the add-on
ships a small [Experiment API](https://webextension-api.thunderbird.net/en/latest/guides/experiments.html)
(`src/experiments/filters/`). This is why Thunderbird warns that the add-on has
full access when you install it. Running filters works like *Run Now* in
Thunderbird's filter dialog: the chosen filters go into a temporary list,
which is applied to the folder. Only enabled filters with *Manually run* ticked are shown.

## Development

Requirements: [uv](https://docs.astral.sh/uv/). No Node.js is needed.

```sh
uv sync                   # create .venv (only dev dependency: pytest)
uv run pytest             # run the tests
uv run scripts/build.py   # build dist/thunderbird-filter-button-<version>.xpi
```

### Try it in Thunderbird

* **Temporary (to try changes):** ☰ → *Add-ons and Themes* → ⚙ → *Debug
  Add-ons* → *Load Temporary Add-on…* and pick `src/manifest.json`. Press
  *Reload* after you change the code; *Inspect* opens the add-on's console.
* **Built XPI:** install `dist/*.xpi` as described above.

Code layout:

```
src/manifest.json                   add-on manifest (single source of the version)
src/popup/                          the popup shown by the toolbar button
src/experiments/filters/            privileged API: filters.list(), filters.run()
src/_locales/                       en, de strings
scripts/build.py, scripts/release.py
```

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
