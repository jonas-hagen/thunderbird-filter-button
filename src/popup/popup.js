"use strict";

const t = (name, ...args) => messenger.i18n.getMessage(name, args);
const statusEl = document.getElementById("status");
const listEl = document.getElementById("filters");

function showError(e) {
  console.error(e);
  statusEl.textContent = t("error", e.message);
}

function addButton(label, onClick) {
  const li = document.createElement("li");
  const button = document.createElement("button");
  button.textContent = label;
  button.addEventListener("click", onClick);
  li.append(button);
  listEl.append(li);
}

// Filtering runs in the background (progress shows in Thunderbird's activity
// manager), so the popup closes as soon as it has started.
async function runFilters(folderId, filterIndices) {
  try {
    await messenger.filters.run(folderId, filterIndices);
    window.close();
  } catch (e) {
    showError(e);
  }
}

async function init() {
  const [tab] = await messenger.mailTabs.query({ active: true, currentWindow: true });
  const folder = tab?.displayedFolder;
  if (!folder) {
    statusEl.textContent = t("noFolder");
    return;
  }

  const filters = await messenger.filters.list(folder.id);
  if (filters.length === 0) {
    statusEl.textContent = t("noFilters");
    return;
  }

  statusEl.textContent = t("runOn", folder.name);
  addButton(t("allFilters"), () => runFilters(folder.id, filters.map(f => f.index)));
  for (const filter of filters) {
    addButton(filter.name, () => runFilters(folder.id, [filter.index]));
  }
}

init().catch(showError);
