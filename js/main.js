// main.js
// Starts every stage. Each stage lives in its own file and exports a
// setup function, so the two of you can work in different files without
// stepping on each other.

import { onScoreChange } from "./guess.js";
import { setupStage1 } from "./stage1.js";
import { setupStage2 } from "./stage2.js";
import { setupStage3 } from "./stage3.js";
import { setupStage4 } from "./stage4.js";

// Shared state. Stage 1 changes the donor, Stages 2 and 3 read it.
export const state = {
  donor: null,
  listeners: [],
  setDonor(donor) {
    this.donor = donor;
    this.listeners.forEach((fn) => fn(donor));
  },
  onDonorChange(fn) {
    this.listeners.push(fn);
  },
};

onScoreChange(({ right, total }) => {
  const el = document.getElementById("guess-score");
  el.textContent = total ? `Guesses right: ${right} of ${total}` : "";
});

// Counts the text spots still waiting for your writing.
// Delete this block once the count is 0.
const left = document.querySelectorAll(".write").length;
document.getElementById("write-count").textContent = left ? `${left} text spots to write` : "";

setupStage1(state);
setupStage2(state);
setupStage3(state);
setupStage4(state);
