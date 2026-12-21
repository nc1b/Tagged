import { DEFAULT_DONOR } from "./rules.js";

// TODO: controls in #donor-controls, donor tag in #donor-tag
export function setupStage1(state) {
  state.setDonor({ ...DEFAULT_DONOR });
}
