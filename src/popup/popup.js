"use strict";

const statusEl = document.getElementById("status");
const listEl = document.getElementById("filters");

function showError(e) {
  console.error(e);
  statusEl.textContent = `Error: ${e.message}`;
}

function addButton(label, onClick, className = "") {
  const li = document.createElement("li");
  li.className = className;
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
    statusEl.textContent = "Open a mail folder first.";
    return;
  }

  const filters = await messenger.filters.list(folder.id);
  if (filters.length === 0) {
    statusEl.textContent = "This account has no enabled filters.";
    return;
  }

  statusEl.textContent = `Run on “${folder.name}”:`;
  addButton("All filters", () => runFilters(folder.id, filters.map(f => f.index)), "all");
  for (const filter of filters) {
    addButton(filter.name, () => runFilters(folder.id, [filter.index]));
  }
}

init().catch(showError);
