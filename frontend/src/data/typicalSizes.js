// "Typical" numbers used when the user has not given a measurement. Every one is an average, so the rules
// that use them only fire on big gaps. A real measurement (on the person or on the garment) always wins.
//
// Sources (men's adult sizing; checked Dec 2026):
//   - Shirt neck and sleeve by size label: averaged from Charles Tyrwhitt and Primark size guides.
//     Sleeve is centre-back-to-cuff in cm.
//   - Body proportions as a fraction of height: Drillis and Contini (1966), via the Penn State
//     "proportionality constants" guide. These are population averages, not for precise design.
//   - Retail trouser length: 32 in (81 cm) is the standard "regular" inseam; jeans come in 30, 32, 34, 36.

// The neck size (inches) each shirt size is cut for. The collar itself runs about COLLAR_ALLOWANCE_IN bigger.
export const NECK_IN_BY_SIZE = { XS: 14.25, S: 14.75, M: 15.5, L: 16.25, XL: 17, XXL: 17.9, XXXL: 18.75 };
export const COLLAR_ALLOWANCE_IN = 0.75;

// Shirt sleeve, centre-back to cuff, cm.
export const SLEEVE_CB_CM = { XS: 84, S: 86, M: 88, L: 91, XL: 93, XXL: 96, XXXL: 98 };

export const TROUSER_INSEAM_CM = 81; // standard regular length
export const TROUSER_LENGTH_ADJUST_CM = { cropped: -9, ankle: -4, tall: 5, long: 5 };

// Fractions of height (average adult).
export const BODY_FROM_HEIGHT = {
  inseamToAnkle: 0.445, // crotch to ankle bone
  sleeveCentreBackToWrist: 0.5, // back of neck, along the arm, to the wrist bone
};

// A garment's sleeve is measured shoulder seam to cuff; the wearer's is back of neck to wrist. This is the gap
// (half a typical shoulder width) between the two starting points.
export const HALF_SHOULDER_CM = 23;
