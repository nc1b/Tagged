const score = { right: 0, total: 0 };
const listeners = [];

export function onScoreChange(fn) {
  listeners.push(fn);
  fn(score);
}

export function askGuess(mount, { question, options, answer, onReveal }) {
  mount.innerHTML = "";
  mount.classList.add("guess");

  const q = document.createElement("p");
  q.className = "guess-question";
  q.textContent = question;
  mount.append(q);

  const row = document.createElement("div");
  row.className = "guess-options";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", question);
  mount.append(row);

  for (const opt of options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = opt.label;
    btn.dataset.value = opt.value;
    btn.addEventListener("click", () => reveal(opt.value));
    row.append(btn);
  }

  function reveal(picked) {
    const wasRight = picked === answer;
    score.total += 1;
    if (wasRight) score.right += 1;
    listeners.forEach((fn) => fn(score));

    for (const btn of row.querySelectorAll("button")) {
      btn.disabled = true;
      if (btn.dataset.value === picked) btn.classList.add("picked");
      if (btn.dataset.value === answer) btn.classList.add("answer");
    }
    mount.classList.add(wasRight ? "was-right" : "was-wrong");
    onReveal(wasRight);
  }
}
