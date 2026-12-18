import { BODY_FROM_HEIGHT, NECK_IN_BY_SIZE, SLEEVE_CB_CM } from "../data/typicalSizes.js";
import { normalizeSize } from "./fitEstimate.js";

// Reads the body measurements and proportion tags the user entered on the profile page.
// Measurements are stored as [{ name, value, unit }]. Everything here returns null when nothing was entered.
const UNIT_TO_CM = { cm: 1, mm: 0.1, in: 2.54, inch: 2.54, inches: 2.54, ft: 30.48 };

export function measureCm(profile, name) {
  const list = Array.isArray(profile?.measurements) ? profile.measurements : [];
  const row = list.find((m) => m?.name === name && Number.isFinite(Number(m.value)) && Number(m.value) > 0);
  if (!row) return null;
  return Number(row.value) * (UNIT_TO_CM[String(row.unit || "cm").toLowerCase()] ?? 1);
}

export const hasProportion = (profile, tag) =>
  Array.isArray(profile?.proportions) && profile.proportions.some((p) => String(p).toLowerCase() === tag.toLowerCase());

// People who say they have a longer torso or shorter legs are helped by lines that lengthen the leg, and a tuck does that.
export const tuckHelpsProportions = (profile) => hasProportion(profile, "Longer torso") || hasProportion(profile, "Shorter legs");


export function heightCm(profile) {
  const h = Number(profile?.height);
  if (!Number.isFinite(h) || h <= 0) return null;
  const unit = String(profile?.heightUnit || "cm").toLowerCase();
  const cm = unit.startsWith("in") ? h * 2.54 : unit === "ft" ? h * 30.48 : h;
  return cm >= 120 && cm <= 230 ? cm : null; // reject typos such as 18 or 1800
}

// The wearer's numbers the rules need: measured when the user gave them, otherwise typical for their height.
// `source` says which, so explanations never present an average as a measurement.
export function wearer(profile) {
  const h = heightCm(profile);
  const measuredInseam = measureCm(profile, "inseam");
  const arm = measureCm(profile, "sleeveLength");
  const shoulder = measureCm(profile, "shoulderWidth");
  const neck = measureCm(profile, "neckCircumference");
  const usual = normalizeSize(profile?.usualSize);
  return {
    heightCm: h,
    // No tape: assume the neck of the shirt size they say fits them.
    neckCm: neck ?? (usual && NECK_IN_BY_SIZE[usual] ? NECK_IN_BY_SIZE[usual] * 2.54 : null),
    neckSource: neck ? "measured" : usual ? "typical" : null,
    inseamCm: measuredInseam ?? (h ? h * BODY_FROM_HEIGHT.inseamToAnkle : null),
    inseamSource: measuredInseam ? "measured" : h ? "typical" : null,
    // Back-of-neck to wrist: half the shoulder width plus the arm if both were measured, else typical for height.
    sleeveCm: arm && shoulder ? shoulder / 2 + arm : h ? h * BODY_FROM_HEIGHT.sleeveCentreBackToWrist : usual ? SLEEVE_CB_CM[usual] : null,
    sleeveSource: arm && shoulder ? "measured" : h || usual ? "typical" : null,
  };
}
