// sim.js
// The engine for Stage 4, "Run the donor program". It has no buttons and no
// drawing. It only keeps track of numbers, so the UI (stage4.js) can call it
// and draw whatever it wants.
//
// One turn = one month. Each month a few donor calls come in. The player
// accepts or declines each one, then the month ends:
//   - accepted bodies are prepared for PREP_MONTHS, then become "ready"
//   - in TERM_MONTH (September) the anatomy class takes the ready bodies
// After 12 months the year is over and we score it.
//
// VERIFY every number in SETTINGS with a real program if you can, and say on
// the page that they're simplified.

export const SETTINGS = {
  months: 12,
  storageCapacity: 24,   // bodies that fit in cold storage at once
  prepMonths: 2,         // months between arrival and being ready to teach
  classNeeds: 20,        // bodies the anatomy class wants in September
  termMonth: 8,          // 0 = January, so 8 = September
  startBudget: 60000,    // dollars for the whole year
  baseCost: 1200,        // pickup + preparation per body
  costPerKm: 3,          // transport cost per km
  callsPerMonth: [2, 4], // min and max calls each month
};

// A small seeded random number generator (mulberry32). Same seed gives the
// same year, so two players can compare runs.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick from a list where each item has a weight. Higher weight = more often.
function weighted(rng, items) {
  const total = items.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng() * total;
  for (const [value, w] of items) {
    roll -= w;
    if (roll < 0) return value;
  }
  return items[items.length - 1][0];
}

export function createSim(seed = Date.now()) {
  return {
    rng: makeRng(seed),
    seed,
    month: 0,
    budget: SETTINGS.startBudget,
    preparing: [],        // { readyInMonth } for each body being prepared
    ready: 0,             // bodies ready for teaching
    calls: [],            // this month's calls waiting for a decision
    stats: {
      accepted: 0,
      declined: 0,
      studentsServed: 0,  // bodies that reached the class
      unusable: 0,        // accepted but couldn't be used for teaching
      turnedAwayGood: 0,  // declined even though they'd have been fine
      complaints: 0,      // families upset by the program's choice
      incidents: 0,       // safety problems
    },
    log: [],              // what happened, for the UI to show
    over: false,
  };
}

// Make this month's donor calls. Each call is one person who died and whose
// body was offered to the program.
export function startMonth(sim) {
  const [lo, hi] = SETTINGS.callsPerMonth;
  const count = lo + Math.floor(sim.rng() * (hi - lo + 1));
  sim.calls = [];
  for (let i = 0; i < count; i++) {
    sim.calls.push({
      id: `${sim.month}-${i}`,
      situation: weighted(sim.rng, [
        ["natural", 70], ["trauma", 15], ["infectious", 10], ["unclaimed", 5],
      ]),
      registered: sim.rng() < 0.75,
      familyAgrees: sim.rng() < 0.85,
      distanceKm: Math.round(10 + sim.rng() * 490),
    });
  }
  return sim.calls;
}

export function storageUsed(sim) {
  return sim.preparing.length + sim.ready;
}

export function costOf(call) {
  return SETTINGS.baseCost + call.distanceKm * SETTINGS.costPerKm;
}

// Is this a donor a typical program would be glad to take?
function isGoodDonor(call) {
  return call.situation === "natural" && call.familyAgrees && call.registered;
}

// The player decides on one call. Returns a list of event codes the UI can
// turn into messages, for example ["accepted", "family-complaint"].
export function decide(sim, callId, accept) {
  const call = sim.calls.find((c) => c.id === callId);
  if (!call) return [];
  sim.calls = sim.calls.filter((c) => c !== call);
  const events = [];

  if (!accept) {
    sim.stats.declined += 1;
    events.push("declined");
    const hadRoom = storageUsed(sim) < SETTINGS.storageCapacity;
    const couldAfford = sim.budget >= costOf(call);
    if (isGoodDonor(call) && hadRoom && couldAfford) {
      sim.stats.turnedAwayGood += 1;
      events.push("turned-away-good");
    }
    sim.log.push({ month: sim.month, call, events });
    return events;
  }

  // Accepting needs space and money. If either is short, it can't happen.
  if (storageUsed(sim) >= SETTINGS.storageCapacity) {
    events.push("no-room");
    sim.stats.declined += 1;
    sim.log.push({ month: sim.month, call, events });
    return events;
  }
  if (sim.budget < costOf(call)) {
    events.push("no-money");
    sim.stats.declined += 1;
    sim.log.push({ month: sim.month, call, events });
    return events;
  }

  sim.budget -= costOf(call);
  sim.stats.accepted += 1;
  events.push("accepted");

  if (!call.familyAgrees) {
    sim.stats.complaints += 1;
    events.push("family-complaint");
  }

  // Some bodies turn out to be unusable for teaching. They still cost money
  // and must be cremated and returned, but they never reach the class.
  let usable = true;
  if (call.situation === "infectious") {
    sim.stats.incidents += 1;
    events.push("safety-incident");
    usable = false;
  } else if (call.situation === "trauma" && sim.rng() < 0.6) {
    events.push("too-damaged");
    usable = false;
  }

  if (usable) {
    sim.preparing.push({ readyInMonth: sim.month + SETTINGS.prepMonths });
  } else {
    sim.stats.unusable += 1;
  }

  sim.log.push({ month: sim.month, call, events });
  return events;
}

// Close the month: undecided calls count as declined, prepared bodies become
// ready, and in September the class takes what it needs.
export function endMonth(sim) {
  for (const call of [...sim.calls]) decide(sim, call.id, false);

  const stillPreparing = [];
  for (const body of sim.preparing) {
    if (body.readyInMonth <= sim.month + 1) sim.ready += 1;
    else stillPreparing.push(body);
  }
  sim.preparing = stillPreparing;

  const monthEvents = [];
  if (sim.month === SETTINGS.termMonth) {
    const used = Math.min(sim.ready, SETTINGS.classNeeds);
    sim.ready -= used;
    sim.stats.studentsServed += used;
    monthEvents.push(used >= SETTINGS.classNeeds ? "term-full" : "term-short");
  }

  sim.month += 1;
  if (sim.month >= SETTINGS.months) sim.over = true;
  return monthEvents;
}

// End-of-year summary. The UI decides how to show it.
export function summary(sim) {
  const s = sim.stats;
  return {
    ...s,
    classShortBy: Math.max(0, SETTINGS.classNeeds - s.studentsServed),
    budgetLeft: sim.budget,
    readyForNextYear: sim.ready + sim.preparing.length,
  };
}
