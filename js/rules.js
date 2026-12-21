// rules.js
// The decision engine. Given a donor and a country, it decides which path
// the body takes and lists the reasons why.
//
// Everything country-specific lives in the COUNTRIES table below, so the
// engine itself never says "if country is UK". To add a country, add a row.
//
// Every rule marked VERIFY needs a source you have read yourself before
// shipping. Put the link in sources.md.

// The four paths a donated body can take.
export const PATHS = {
  ORGANS: "organs",       // organ and tissue transplant
  ANATOMY: "anatomy",     // medical school anatomy lab
  FORENSIC: "forensic",   // forensic research facility ("body farm")
  DECLINED: "declined",   // not accepted, a backup plan is needed
};

// What the player can set about their donor in Stage 1.
// registered:     did they sign up before they died?
// program:        which kind of program they signed up with
// familyAgrees:   does the next of kin support the donation?
// organDonor:     are they also registered as an organ donor?
// situation:      how and where they died
export const DEFAULT_DONOR = {
  registered: true,
  program: "anatomy",      // "anatomy" | "forensic"
  familyAgrees: true,
  organDonor: false,
  situation: "natural",    // "natural" | "trauma" | "infectious" | "unclaimed"
};

// One row per country. Each field is a yes/no question about that
// country's system. The engine reads these instead of hard-coding names.
export const COUNTRIES = {
  US: {
    name: "United States",
    // Revised Uniform Anatomical Gift Act: once a donor makes the gift,
    // others are barred from revoking it (see sources.md, Utah 26B-8-307).
    // Programs can still decline for other reasons.
    familyCanStopRegisteredGift: false,
    // UT Knoxville's forensic program takes family donations of people who
    // didn't pre-register, depending on its needs. VERIFY for anatomy programs.
    familyCanDonateUnregistered: true,
    // VERIFY: varies by state, most programs no longer take unclaimed bodies.
    takesUnclaimedBodies: false,
    // UT Knoxville's Anthropology Research Facility, plus others.
    hasForensicFacility: true,
    // VERIFY: first-person organ donor registration is legally binding.
    familyCanBlockOrgans: false,
  },
  UK: {
    name: "United Kingdom",
    // Human Tissue Act 2004 + HTA guidance: consent must be the donor's own,
    // written, signed and witnessed. If the family holds conflicting views
    // the HTA advises establishments to decline.
    familyCanStopRegisteredGift: true,
    familyCanDonateUnregistered: false,
    takesUnclaimedBodies: false,
    // VERIFY: check whether any UK facility is operating now.
    hasForensicFacility: false,
    // VERIFY: opt-out system, but families are still consulted.
    familyCanBlockOrgans: true,
  },
  IT: {
    name: "Italy",
    // Law 10/2020: written declaration + a named trustee. The law doesn't say
    // family can override; the Bioethics Committee said they shouldn't.
    familyCanStopRegisteredGift: false,
    familyCanDonateUnregistered: false,
    // Law 10/2020 Art. 10 repealed the 1933 rule on unclaimed bodies.
    takesUnclaimedBodies: false,
    hasForensicFacility: false,
    familyCanBlockOrgans: false,
  },
  IN: {
    name: "India",
    familyCanStopRegisteredGift: true,
    // VERIFY: only about ten state Anatomy Acts have a donation clause.
    // Pick one state that does and check what it says about relatives.
    familyCanDonateUnregistered: true,
    // State Anatomy Acts (e.g. Haryana 1974, s.5) send unclaimed bodies to
    // medical colleges. The waiting period is set by each state's rules, so
    // don't claim "48 hours" unless you find it in your state's rules.
    takesUnclaimedBodies: true,
    hasForensicFacility: false,
    familyCanBlockOrgans: true,
  },
};

// The main function. Returns { path, reasons } where reasons is a list of
// short codes. Your text file turns each code into a sentence you wrote.
export function calculateOutcome(donor, countryCode) {
  const c = COUNTRIES[countryCode];
  const reasons = [];

  // 1. Infectious disease rules out every path. Programs must protect
  //    students and staff, and transplants could pass the disease on.
  if (donor.situation === "infectious") {
    reasons.push("infectious");
    return { path: PATHS.DECLINED, reasons };
  }

  // 2. Organ donation comes first, because it saves lives and has to happen
  //    within hours. It usually needs a hospital death on a ventilator,
  //    which we model as "trauma".
  if (donor.organDonor && donor.situation === "trauma") {
    if (!donor.familyAgrees && c.familyCanBlockOrgans) {
      reasons.push("family-blocked-organs");
    } else {
      reasons.push("organs-recovered");
      // Most anatomy programs will not take a body after organ recovery.
      reasons.push("organs-rule-out-anatomy");
      return { path: PATHS.ORGANS, reasons };
    }
  }

  // 3. Unclaimed bodies: nobody signed and no family can speak for them.
  if (donor.situation === "unclaimed") {
    if (c.takesUnclaimedBodies) {
      reasons.push("unclaimed-taken");
      return { path: PATHS.ANATOMY, reasons };
    }
    reasons.push("unclaimed-not-allowed");
    return { path: PATHS.DECLINED, reasons };
  }

  // 4. Consent. Either the donor signed up, or the family donates for them.
  if (donor.registered) {
    if (!donor.familyAgrees && c.familyCanStopRegisteredGift) {
      reasons.push("family-objected");
      return { path: PATHS.DECLINED, reasons };
    }
    reasons.push(donor.familyAgrees ? "registered" : "registered-wish-wins");
  } else {
    if (!c.familyCanDonateUnregistered) {
      reasons.push("needs-own-consent");
      return { path: PATHS.DECLINED, reasons };
    }
    if (!donor.familyAgrees) {
      reasons.push("no-consent-at-all");
      return { path: PATHS.DECLINED, reasons };
    }
    reasons.push("family-donated");
  }

  // 5. Which program? Forensic facilities study decomposition, so trauma
  //    is fine for them. Anatomy labs usually turn down major trauma.
  const wantsForensic = donor.program === "forensic";
  if (wantsForensic && c.hasForensicFacility) {
    reasons.push("forensic-accepted");
    return { path: PATHS.FORENSIC, reasons };
  }
  if (wantsForensic) reasons.push("no-forensic-facility");

  if (donor.situation === "trauma") {
    reasons.push("trauma-anatomy-declined");
    return { path: PATHS.DECLINED, reasons };
  }

  reasons.push("anatomy-accepted");
  return { path: PATHS.ANATOMY, reasons };
}
