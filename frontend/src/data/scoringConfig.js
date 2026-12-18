// All tunable numbers for the recommendation engine live here.
export const scoringConfig = {
  craftPenalty: 0.5, // points removed per 1.0 that the worst craft check falls below 0.8
  // Factors that have no data for a given outfit (no history, no profile, no aesthetic chosen)
  // are dropped and the remaining weights are renormalized, so the final score is always 0..1.
  mainWeights: {
    compatibility: 0.26,
    aesthetic: 0.18,
    context: 0.18,
    personal: 0.12,
    silhouette: 0.08,
    fit: 0.16,
    template: 0.06,
    craft: 0.08,
    novelty: 0.04,
  },

  pairwiseWeights: { color: 0.35, pattern: 0.2, formality: 0.2, style: 0.25 },

  // How much each pair of pieces matters inside an outfit (keys are the two families, sorted).
  pairImportance: {
    "bottom|top": 3,
    "bottom|footwear": 2,
    "footwear|top": 1.5,
    "outerwear|top": 1.5,
    "bottom|outerwear": 1.2,
    "footwear|onepiece": 2.5,
    "onepiece|outerwear": 1.5,
  },

  // Weights inside one item's context score.
  contextWeights: { formality: 0.4, weather: 0.35, tags: 0.25 },
  contextFamilyWeights: {
    top: 1,
    bottom: 1,
    onepiece: 1.2,
    footwear: 0.8,
    outerwear: 0.9,
    accessory: 0.4,
  },

  contexts: {
    casual: {
      formality: 0.35,
      tolerance: 0.35,
      weather: null,
      tags: ["casual", "everyday_wear", "mild_weather"],
    },
    formal: {
      formality: 0.85,
      tolerance: 0.25,
      weather: null,
      tags: ["formal", "evening", "workday", "smart_casual"],
    },
    work: {
      formality: 0.6,
      tolerance: 0.25,
      weather: null,
      tags: ["workday", "smart_casual"],
    },
    goingout: {
      formality: 0.55,
      tolerance: 0.3,
      weather: null,
      tags: ["evening", "smart_casual", "weekend"],
    },
    event: {
      formality: 0.55, // church and events: smart-casual is the target, not formal wear
      tolerance: 0.35,
      weather: null,
      tags: ["formal", "smart_casual", "evening"],
    },
    lounge: {
      formality: 0.1,
      tolerance: 0.3,
      weather: null,
      tags: ["casual", "loungewear", "everyday_wear"],
    },
    warm: {
      formality: 0.4,
      tolerance: 0.45,
      weather: "warm",
      tags: ["hot_weather", "summer", "weekend", "casual"],
    },
    cold: {
      formality: 0.5,
      tolerance: 0.45,
      weather: "cold",
      tags: ["cold_weather", "winter", "workday"],
    },
    rainy: {
      formality: 0.5,
      tolerance: 0.45,
      weather: "rain",
      tags: ["rain_protection", "workday", "smart_casual"],
    },
  },

  thresholds: {
    minScore: 0.45,
    hardFail: 0.2, // a core piece scoring below this for the context blocks the outfit (e.g. sandals for "formal")
    maxFormalityGap: 0.55, // e.g. athletic shorts + oxford shirt is never generated
  },

  contrastStretch: 1.3, // spreads compatibility scores around contrastCenter so good and bad outfits separate
  contrastCenter: 0.72, // typical pair-average score; centering on 0.5 pushed most outfits to the 100% ceiling
  noveltyDecay: 0.85, // each older outfit in history counts 15% less
  diversityPenalty: 0.2, // how strongly a result is penalized for overlapping already-chosen results
  neutralScore: 0.5,

  // ---- colors -------------------------------------------------------------
  neutralColors: [
    "white",
    "ivory",
    "cream",
    "beige",
    "stone",
    "khaki",
    "tan",
    "grey",
    "charcoal",
    "black",
    "navy",
    "denim",
    "brown",
  ],
  colorPalette: {
    white: { hex: "#f7f7f5", family: "white" },
    ivory: { hex: "#f4f1e6", family: "white" },
    cream: { hex: "#f3ecd7", family: "white" },
    beige: { hex: "#d8c9a8", family: "beige" },
    stone: { hex: "#bdb6a8", family: "beige" },
    khaki: { hex: "#bfa97a", family: "beige" },
    tan: { hex: "#c9a272", family: "beige" },
    grey: { hex: "#8b8e94", family: "grey" },
    charcoal: { hex: "#3d3f45", family: "grey" },
    black: { hex: "#17161d", family: "black" },
    navy: { hex: "#1f2f4a", family: "blue" },
    denim: { hex: "#3b5b8c", family: "blue" },
    indigo: { hex: "#2e3a6e", family: "blue" },
    blue: { hex: "#3f7fd0", family: "blue" },
    lightblue: { hex: "#9cc3ea", family: "blue" },
    teal: { hex: "#2a8f8f", family: "green" },
    green: { hex: "#3f8f5a", family: "green" },
    olive: { hex: "#6b7340", family: "green" },
    forest: { hex: "#1f5a3a", family: "green" },
    yellow: { hex: "#e8c547", family: "yellow" },
    mustard: { hex: "#d4a017", family: "yellow" },
    orange: { hex: "#e8832e", family: "orange" },
    terracotta: { hex: "#c8613f", family: "orange" },
    red: { hex: "#cc2f2f", family: "red" },
    wine: { hex: "#7a2236", family: "red" },
    pink: { hex: "#e89ab5", family: "pink" },
    purple: { hex: "#7a4fb0", family: "purple" },
    brown: { hex: "#6b4a32", family: "brown" },
  },
  colorAliases: {
    gray: "grey",
    grey: "grey",
    slate: "charcoal",
    graphite: "charcoal",
    burgundy: "wine",
    maroon: "wine",
    oxblood: "wine",
    crimson: "red",
    scarlet: "red",
    golden: "yellow",
    gold: "mustard",
    lemon: "yellow",
    amber: "mustard",
    rust: "terracotta",
    coral: "orange",
    peach: "orange",
    camel: "tan",
    sand: "beige",
    taupe: "stone",
    cork: "tan",
    sky: "lightblue",
    "light blue": "lightblue",
    "sky blue": "lightblue",
    "baby blue": "lightblue",
    "royal blue": "blue",
    cobalt: "blue",
    jeans: "denim",
    mint: "green",
    lime: "green",
    emerald: "green",
    sage: "olive",
    "army green": "olive",
    "forest green": "forest",
    lavender: "purple",
    violet: "purple",
    plum: "purple",
    magenta: "pink",
    blush: "pink",
    rose: "pink",
    "off white": "ivory",
    offwhite: "ivory",
    silver: "grey",
    chocolate: "brown",
    coffee: "brown",
  },
  // Hand-tuned pairs. Anything not listed falls back to a hue/lightness model, so colors
  // such as yellow, grey or green no longer collapse to a flat 0.5.
  // Changed from the original table: black with white/ivory/cream/beige/stone was 0.5-0.6, which
  // understated classic pairings. Entries were also made symmetric.
  colorCompatibilityTable: {
    ivory: {
      ivory: 0.9,
      white: 0.85,
      navy: 0.8,
      black: 0.7,
      terracotta: 0.72,
      olive: 0.7,
      stone: 0.88,
      brown: 0.7,
      wine: 0.6,
    },
    white: {
      white: 0.9,
      navy: 0.8,
      black: 0.85,
      terracotta: 0.8,
      olive: 0.75,
      stone: 0.9,
      brown: 0.7,
      wine: 0.7,
    },
    navy: {
      navy: 0.9,
      black: 0.65,
      terracotta: 0.7,
      olive: 0.78,
      stone: 0.75,
      brown: 0.68,
      wine: 0.6,
    },
    black: {
      black: 0.9,
      terracotta: 0.5,
      olive: 0.45,
      stone: 0.5,
      brown: 0.5,
      wine: 0.55,
    },
    terracotta: {
      terracotta: 0.9,
      olive: 0.7,
      stone: 0.75,
      brown: 0.8,
      wine: 0.78,
    },
    olive: { olive: 0.9, stone: 0.8, brown: 0.72, wine: 0.6 },
    stone: { stone: 0.9, black: 0.65, brown: 0.75, wine: 0.7 },
    brown: { brown: 0.9, wine: 0.7 },
    wine: { wine: 0.9 },
    beige: {
      beige: 0.9,
      white: 0.88,
      ivory: 0.85,
      navy: 0.72,
      black: 0.65,
      terracotta: 0.78,
      olive: 0.72,
      stone: 0.82,
      brown: 0.8,
      wine: 0.7,
    },
    cream: {
      cream: 0.9,
      white: 0.9,
      ivory: 0.9,
      navy: 0.72,
      black: 0.7,
      terracotta: 0.76,
      olive: 0.73,
      stone: 0.85,
      brown: 0.78,
      wine: 0.7,
    },
    indigo: {
      indigo: 0.9,
      white: 0.8,
      ivory: 0.8,
      navy: 0.88,
      black: 0.55,
      terracotta: 0.7,
      olive: 0.7,
      stone: 0.75,
      brown: 0.7,
      wine: 0.58,
    },
  },

  // ---- patterns -----------------------------------------------------------
  patternCompatibilityTable: {
    solid: {
      solid: 0.85,
      striped: 0.8,
      checked: 0.7,
      floral: 0.7,
      print: 0.75,
      textured: 0.8,
    },
    striped: {
      striped: 0.6,
      checked: 0.4,
      floral: 0.4,
      print: 0.4,
      textured: 0.65,
    },
    checked: { checked: 0.55, floral: 0.3, print: 0.35, textured: 0.55 },
    floral: { floral: 0.5, print: 0.3, textured: 0.55 },
    print: { print: 0.3, textured: 0.55 },
    textured: { textured: 0.8 },
  },
  patternLoudness: {
    solid: 0,
    textured: 0.1,
    striped: 0.5,
    checked: 0.7,
    floral: 0.8,
    print: 0.9,
  },

  // ---- styles -------------------------------------------------------------
  aestheticAliases: {
    clean: "minimal",
    simple: "minimal",
    basic: "minimal",
    modern: "minimal",
    tailored: "classic",
    smart: "classic",
    preppy: "classic",
    timeless: "classic",
    formal: "classic",
    urban: "street",
    streetwear: "street",
    sporty: "athleisure",
    athletic: "athleisure",
    gym: "athleisure",
    bohemian: "boho",
    cultural: "traditional",
    traditional_wear: "traditional",
    african: "traditional",
  },
  // Partial credit between related aesthetics (symmetric).
  aestheticAffinity: {
    minimal: { classic: 0.7, street: 0.45, athleisure: 0.5 },
    classic: { preppy: 0.8, street: 0.35, traditional: 0.4 },
    street: { athleisure: 0.7, boho: 0.4 },
    boho: { traditional: 0.6 },
  },

  // ---- silhouette ---------------------------------------------------------
  volumeMap: {
    low: 0.2,
    slim: 0.3,
    fitted: 0.3,
    skinny: 0.25,
    medium: 0.5,
    regular: 0.5,
    straight: 0.5,
    uncertain: null,
    relaxed: 0.65,
    loose: 0.7,
    high: 0.8,
    wide: 0.8,
    "wide-leg": 0.8,
    oversized: 0.88,
  },
  lengthMap: {
    cropped: 0.2,
    short: 0.35,
    regular: 0.5,
    long: 0.75,
    extra_long: 0.9,
    uncertain: null,
  },

  // ---- fit estimate from low-effort input (see engine/fitEstimate.js) ----------
  fit: {
    // Body chest (cm) each letter size is cut for: midpoints of Nike's men's tops chart (XS-XXL).
    // XXS and XXXL are extrapolated. Brands differ, so a per-garment "feel" tap overrides this.
    // Typical dress-shirt collar sizes by label, in inches.
    collarIn: { XS: 14, S: 14.5, M: 15.5, L: 16.5, XL: 17.5, XXL: 18.5, XXXL: 19.5 },
    collarOkIn: 2.5, // up to this much collar room is fine; beyond it the collar gapes
    sizeChestMid: { XXS: 77, XS: 84.5, S: 92, M: 99.5, L: 108, XL: 117.5, XXL: 129.5, XXXL: 142 },
    // Ease = garment minus body, in cm. Adapted from published chest-ease tables (jackets/knitwear
    // disagree by a few cm). Starting values to calibrate against real feedback, not facts.
    bands: {
      top: { slim: [8, 10], regular: [10, 14], relaxed: [14, 20], oversized: [20, 30] },
      bottom: { slim: [0, 4], regular: [4, 12], relaxed: [12, 22], oversized: [22, 34] },
    },
    outerwearExtra: 6,
    // What each "how does it feel on you?" tap means, as ease in cm.
    feelEase: {
      top: { tight: 2, close: 8, comfortable: 13, roomy: 20, baggy: 32 },
      bottom: { tight: 0, close: 3, comfortable: 8, roomy: 17, baggy: 30 },
    },
    // Where the hem lands on the wearer.
    hemScore: {
      top: { cropped: 0.6, waist: 1, hip: 1, thigh: 0.45, knee: 0.2 },
      bottom: { short: 0.7, ankle: 1, break: 0.9, pooling: 0.35 },
    },
    tolerance: 8, // cm outside the wanted band at which the ease score reaches 0
    hardMargin: 12, // cm outside the band at which a piece counts as far too big or too small
  },

  // ---- keyword inference for sparse garment data --------------------------
  formalityKeywords: [
    [/\b(tuxedo)\b/, 1],
    [/\b(suit)\b/, 0.95],
    [/blazer/, 0.85],
    [/dress shirt|oxford/, 0.78],
    [/dress (trouser|pant)s?|\bslacks\b/, 0.78],
    [/trouser/, 0.6], // plain "trousers" spans casual to smart, so stay mid-range
    [/loafer|derby|brogue/, 0.75],
    [/\bheels?\b|pumps?/, 0.8],
    [/button.?(up|down)/, 0.55],
    [/chino/, 0.55],
    [/\bpolo\b/, 0.45],
    [/cardigan|sweater|jumper/, 0.4],
    [/\bboots?\b/, 0.5],
    [/\bjeans?\b|denim/, 0.35],
    [/henley/, 0.3],
    [/sneaker|trainer/, 0.3],
    [/t.?shirt|\btee\b/, 0.2],
    [/hoodie|sweatshirt/, 0.15],
    [/sweatpant|jogger|track/, 0.1],
    [/\bshorts\b/, 0.2],
    [/sandal|flip.?flop|slides/, 0.15],
    [/\btank|singlet/, 0.1],
    [/athletic|gym|sport/, 0.1],
    [/tunic|dashiki|kaftan|agbada|senator/, 0.55],
  ],
  warmCues: [
    [/\bshorts\b/, 1],
    [/sandal|flip.?flop|slides/, 1],
    [/\btank|sleeveless|singlet/, 1],
    [/short.?sleeve/, 0.5],
    [/linen|tropical|summer|beach|swim/, 0.7],
    [/lightweight|breathable/, 0.5],
  ],
  coldCues: [
    [/winter|thermal|fleece|parka|puffer/, 1],
    [
      /\bwool|\bknit|cable|sweater|sweatshirt|hoodie|cardigan|turtleneck|jumper/,
      0.8,
    ],
    [/scarf|beanie|glove|mitten/, 1],
    [/coat|jacket/, 0.8],
    [/boot/, 0.7],
    [/long.?sleeve/, 0.3],
  ],
  rainCues: [
    [
      /rain|waterproof|water.?resistant|trench|wellington|anorak|windbreaker|slicker/,
      1,
    ],
    [/boot/, 0.6],
  ],
};
