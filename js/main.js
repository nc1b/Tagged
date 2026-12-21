import { onScoreChange } from "./guess.js";
import { setupStage1 } from "./stage1.js";
import { setupStage2 } from "./stage2.js";
import { setupStage3 } from "./stage3.js";
import { setupStage4 } from "./stage4.js";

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

const left = document.querySelectorAll(".write").length;
document.getElementById("write-count").textContent = left ? `${left} text spots to write` : "";

setupStage1(state);
setupStage2(state);
setupStage3(state);
setupStage4(state);
