export const PATHS = {
  ORGANS: "organs",
  ANATOMY: "anatomy",
  FORENSIC: "forensic",
  DECLINED: "declined",
};

export const DEFAULT_DONOR = {
  registered: true,
  program: "anatomy",
  familyAgrees: true,
  organDonor: false,
  situation: "natural",
};

// Sources for each rule are in sources.md.
export const COUNTRIES = {
  US: {
    name: "United States",
    familyCanStopRegisteredGift: false,
    familyCanDonateUnregistered: true, // TODO: verify for anatomy programs
    takesUnclaimedBodies: false, // TODO: varies by state
    hasForensicFacility: true,
    familyCanBlockOrgans: false, // TODO: verify
  },
  UK: {
    name: "United Kingdom",
    familyCanStopRegisteredGift: true,
    familyCanDonateUnregistered: false,
    takesUnclaimedBodies: false,
    hasForensicFacility: false, // TODO: verify
    familyCanBlockOrgans: true, // TODO: verify
  },
  IT: {
    name: "Italy",
    familyCanStopRegisteredGift: false,
    familyCanDonateUnregistered: false,
    takesUnclaimedBodies: false,
    hasForensicFacility: false,
    familyCanBlockOrgans: false,
  },
  IN: {
    name: "India",
    familyCanStopRegisteredGift: true,
    familyCanDonateUnregistered: true, // TODO: depends on the state's Act
    takesUnclaimedBodies: true,
    hasForensicFacility: false,
    familyCanBlockOrgans: true,
  },
};

export function calculateOutcome(donor, countryCode) {
  const c = COUNTRIES[countryCode];
  const reasons = [];

  if (donor.situation === "infectious") {
    reasons.push("infectious");
    return { path: PATHS.DECLINED, reasons };
  }

  if (donor.organDonor && donor.situation === "trauma") {
    if (!donor.familyAgrees && c.familyCanBlockOrgans) {
      reasons.push("family-blocked-organs");
    } else {
      reasons.push("organs-recovered");
      reasons.push("organs-rule-out-anatomy");
      return { path: PATHS.ORGANS, reasons };
    }
  }

  if (donor.situation === "unclaimed") {
    if (c.takesUnclaimedBodies) {
      reasons.push("unclaimed-taken");
      return { path: PATHS.ANATOMY, reasons };
    }
    reasons.push("unclaimed-not-allowed");
    return { path: PATHS.DECLINED, reasons };
  }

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
