// stage1.js  (Divij)
// Build the donor. Uses DEFAULT_DONOR from rules.js as the starting point.
//
// To do:
// - Draw a control for each field in DEFAULT_DONOR inside #donor-controls
//   (toggles for yes/no, a radio group for program and situation).
// - When anything changes, call state.setDonor({ ...newDonor }).
// - Draw the donor "tag" in #donor-tag so it shows the current choices.

import { DEFAULT_DONOR } from "./rules.js";

export function setupStage1(state) {
  state.setDonor({ ...DEFAULT_DONOR });
}
