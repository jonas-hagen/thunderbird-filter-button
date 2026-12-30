"use strict";

// Privileged code: Thunderbird has no WebExtension API for message filters.
// Mirrors "Run Now" in Thunderbird's own filter dialog (FilterListDialog.js).

var { ExtensionCommon } = ChromeUtils.importESModule("resource://gre/modules/ExtensionCommon.sys.mjs");
var { MailServices } = ChromeUtils.importESModule("resource:///modules/MailServices.sys.mjs");
var { getFolder } = ChromeUtils.importESModule("resource:///modules/ExtensionAccounts.sys.mjs");

function lookup(folderId) {
  const { folder } = getFolder(folderId);
  return { folder, filterList: folder.server.getFilterList(null) };
}

this.filters = class extends ExtensionCommon.ExtensionAPI {
  getAPI(context) {
    return {
      filters: {
        async list(folderId) {
          const { filterList } = lookup(folderId);
          const result = [];
          for (let index = 0; index < filterList.filterCount; index++) {
            const filter = filterList.getFilterAt(index);
            if (filter.enabled) {
              result.push({ index, name: filter.filterName });
            }
          }
          return result;
        },

        async run(folderId, filterIndices) {
          const { folder, filterList } = lookup(folderId);
          // applyFiltersToFolders runs every filter in the list it gets, even
          // disabled ones, so build a temporary list with only the chosen ones.
          const toRun = MailServices.filters.getTempFilterList(folder);
          toRun.loggingEnabled = filterList.loggingEnabled;
          toRun.logStream = filterList.logStream;
          filterIndices.forEach((filterIndex, position) => {
            toRun.insertFilterAt(position, filterList.getFilterAt(filterIndex));
          });
          const msgWindow = Services.wm.getMostRecentWindow("mail:3pane")?.msgWindow ?? null;
          MailServices.filters.applyFiltersToFolders(toRun, [folder], msgWindow);
        },
      },
    };
  }
};
