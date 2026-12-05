// Turns any picked colour (hex) into the closest colour in Fitzii's named palette.
// The engine's neutral detection, pairing table and colour families are all keyed by name, so a raw hex
// would lose them. We keep the hex for display and send the snapped name to the engine.
import { scoringConfig } from "../data/scoringConfig.js";

const toLinear = (channel) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

// sRGB hex -> CIELAB (D65). Distances in Lab track how different two colours look.
export function hexToLab(hex) {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!match) return null;
  const n = parseInt(match[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLinear(v / 255));
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

export function snapToPalette(hex, palette = scoringConfig.colorPalette) {
  const lab = hexToLab(hex);
  if (!lab) return null;
  let best = null;
  for (const [name, { hex: reference }] of Object.entries(palette)) {
    const other = hexToLab(reference);
    const distance = Math.hypot(lab[0] - other[0], lab[1] - other[1], lab[2] - other[2]);
    if (!best || distance < best.distance) best = { name, hex: reference, distance: Number(distance.toFixed(2)) };
  }
  return best;
}
