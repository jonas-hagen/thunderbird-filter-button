"use strict";

// Privileged code: Thunderbird has no WebExtension API for message filters.
// Mirrors "Run Now" in Thunderbird's own filter dialog (FilterListDialog.js).

var { ExtensionCommon } = ChromeUtils.importESModule("resource://gre/modules/ExtensionCommon.sys.mjs");
var { MailServices } = ChromeUtils.importESModule("resource:///modules/MailServices.sys.mjs");
var { getFolder } = ChromeUtils.importESModule("resource:///modules/ExtensionAccounts.sys.mjs");
var { ExtensionUtils } = ChromeUtils.importESModule("resource://gre/modules/ExtensionUtils.sys.mjs");

function lookup(folderId) {
  const { folder } = getFolder(folderId);
  return { folder, filterList: folder.server.getFilterList(null) };
}

// Offered filters: enabled, with "Manually run" ticked in the filter editor.
function isManual(filter) {
  return filter.enabled && (filter.filterType & Ci.nsMsgFilterType.Manual) !== 0;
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
            if (isManual(filter)) {
              result.push({ index, name: filter.filterName });
            }
          }
          return result;
        },

        async run(folderId, filterIndices) {
          const { folder, filterList } = lookup(folderId);
          // Indices come from an earlier list(). If the filters were edited
          // since, refuse rather than run the wrong or a non-manual filter.
          const filters = filterIndices.map(i => (i < filterList.filterCount ? filterList.getFilterAt(i) : null));
          if (new Set(filterIndices).size !== filterIndices.length || filters.some(f => !f || !isManual(f))) {
            throw new ExtensionUtils.ExtensionError(context.extension.localizeMessage("filtersChanged"));
          }
          // applyFiltersToFolders runs every filter in the list it gets, even
          // disabled ones, so build a temporary list with only the chosen ones.
          const toRun = MailServices.filters.getTempFilterList(folder);
          toRun.loggingEnabled = filterList.loggingEnabled;
          toRun.logStream = filterList.logStream;
          filters.forEach((filter, position) => toRun.insertFilterAt(position, filter));
          const msgWindow = Services.wm.getMostRecentWindow("mail:3pane")?.msgWindow ?? null;
          MailServices.filters.applyFiltersToFolders(toRun, [folder], msgWindow);
        },
      },
    };
  }
};
