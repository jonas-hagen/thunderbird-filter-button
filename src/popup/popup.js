"use strict";

const statusEl = document.getElementById("status");
const listEl = document.getElementById("filters");

function addButton(label, className) {
  const li = document.createElement("li");
  li.className = className;
  const button = document.createElement("button");
  button.textContent = label;
  li.append(button);
  listEl.append(li);
  return button;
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
  addButton("All filters", "all");
  for (const filter of filters) {
    addButton(filter.name, "filter");
  }
}

init().catch(e => {
  console.error(e);
  statusEl.textContent = `Error: ${e.message}`;
});
