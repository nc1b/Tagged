// stage4.js  (Sahaj)
// The UI for "Run the donor program". All the numbers live in sim.js.
//
// The loop:
//   const sim = createSim();
//   startMonth(sim)            -> gives this month's calls
//   decide(sim, call.id, true) -> accept (false = decline), returns events
//   endMonth(sim)              -> moves time forward, returns month events
//   repeat until sim.over, then show summary(sim)
//
// To do:
// - Draw each call as a card with Accept / Decline buttons.
// - Show the budget, storage (storageUsed vs SETTINGS.storageCapacity),
//   and a countdown to September.
// - Turn each event code into a short message you write.
// - End-of-year screen from summary(sim), with a "Play another year" button.
// - Balance it: play 10 years and tweak SETTINGS until it's hard but fair.

import { createSim, startMonth, decide, endMonth, summary, storageUsed, SETTINGS } from "./sim.js";

export function setupStage4(state) {}
