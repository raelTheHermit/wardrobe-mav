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
