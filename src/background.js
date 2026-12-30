"use strict";

// Background event page. Filter logic will live in the Experiment API
// (src/experiments/filters/) added in step 2.
messenger.runtime.onInstalled.addListener(({ reason }) => {
  console.log(`Filter Button installed (${reason})`);
});
