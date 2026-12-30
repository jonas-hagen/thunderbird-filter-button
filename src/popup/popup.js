"use strict";

async function getDisplayedFolder() {
  const [tab] = await messenger.mailTabs.query({ active: true, currentWindow: true });
  return tab?.displayedFolder ?? null;
}

async function init() {
  const folderEl = document.getElementById("folder");
  try {
    const folder = await getDisplayedFolder();
    folderEl.textContent = folder
      ? `Folder: ${folder.name}`
      : "No mail folder is open.";
  } catch (e) {
    console.error(e);
    folderEl.textContent = `Error: ${e.message}`;
  }
}

init();
