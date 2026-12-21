// stage2.js  (Divij)
// Follow the journey for the current donor in one country (start with "US").
//
// To do:
// - Use askGuess (guess.js) in #journey-guess: "Where will this donor go?"
//   with one option per PATHS value. answer = calculateOutcome(donor, "US").path
// - After the reveal, draw the timeline slider in #journey-timeline:
//   Hour 0, Day 1, Week 2, Month 6, Year 2, showing what happens on that path.
// - Add 3 challenges in #journey-challenges, for example
//   "Get a declined donor accepted by changing one thing."
// - Redraw when state.onDonorChange fires.

import { calculateOutcome, PATHS } from "./rules.js";
import { askGuess } from "./guess.js";

export function setupStage2(state) {}
