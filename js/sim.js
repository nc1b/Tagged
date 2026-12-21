// TODO: check these numbers against a real program
export const SETTINGS = {
  months: 12,
  storageCapacity: 24,
  prepMonths: 2,
  classNeeds: 20,
  termMonth: 8, // September
  startBudget: 60000,
  baseCost: 1200,
  costPerKm: 3,
  callsPerMonth: [2, 4],
};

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
    preparing: [],
    ready: 0,
    calls: [],
    stats: {
      accepted: 0,
      declined: 0,
      studentsServed: 0,
      unusable: 0,
      turnedAwayGood: 0,
      complaints: 0,
      incidents: 0,
    },
    log: [],
    over: false,
  };
}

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

function isGoodDonor(call) {
  return call.situation === "natural" && call.familyAgrees && call.registered;
}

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

export function summary(sim) {
  const s = sim.stats;
  return {
    ...s,
    classShortBy: Math.max(0, SETTINGS.classNeeds - s.studentsServed),
    budgetLeft: sim.budget,
    readyForNextYear: sim.ready + sim.preparing.length,
  };
}
