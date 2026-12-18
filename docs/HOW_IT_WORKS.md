# How Fitzii picks outfits (no AI)

Fitzii is a **rule-based** picker. It never guesses and never calls an AI. The same wardrobe and the same
settings always give the same outfits, and every pick can say why.

## The one-minute version

1. Take only the clothes marked **available**.
2. Build every sensible outfit (top + bottom + shoes, or a one-piece + shoes, plus optional layer).
3. Throw out combinations that break a hard rule (for example, a dress and trousers together).
4. **Score** each remaining outfit on nine things (below).
5. For each, try the **styling moves** (tuck, roll, wear it oversized on purpose) and keep whichever helps.
6. Show the best outfit and two different alternatives, each with up to three plain-English reasons.

## What the user tells it

| Input | How | Used for |
|---|---|---|
| Usual size (tops, bottoms) | Setup | Fit: compares every garment's size label to it |
| How loose they like clothes | Setup | Which fit counts as "good" |
| Looks (1-2, e.g. old money, alté) | Setup or Today | Look match |
| Occasion | Chips on Today | Dressiness range |
| Per garment: type, size, colour | Add form (3 taps) | Everything else is worked out |
| Optional: how it feels, where the hem hits | Add form | Sharper fit |
| Available / in the wash | Wardrobe | Which clothes are used |
| More / Less like this | Taps | Small nudges to ranking |

## The nine scores

Each outfit gets a score from 0 to 1 on each, then they are combined with these weights (relative, then rescaled so they add to 1).
If a score has no evidence (say, no size given), it is left out instead of guessed.

| Score | Weight | The question it answers |
|---|---|---|
| Compatibility | 0.26 | Do the colours, patterns and dressiness of each pair of pieces work together? |
| Look | 0.18 | Does it match the chosen look's rule card? |
| Occasion | 0.18 | Is it dressed right for Work, Lounge, Church or event...? |
| Personal | 0.12 | Does it use colours and styles the user said they like? |
| Fit | 0.16 | Is each piece the right size for this person? |
| Silhouette | 0.08 | Are the shapes balanced (volume top vs bottom)? |
| Craft rules | 0.08 | One statement piece, shoes match the dressiness, layers sized alike... |
| Template | 0.06 | Does it follow a known outfit shape? |
| Freshness | 0.04 | Has it been worn lately? |

## Fit without a tape measure

*Ease* = how much bigger a garment is than the body, in cm. Each garment type has a normal ease for slim, regular,
relaxed and oversized cuts. We estimate ease from the size label: ease = normal ease + (garment size step - usual
size step), using a standard size chart. A "how it feels" tap overrides the estimate. Being a little outside the
wanted range lowers the score; being far outside (more than 12 cm) blocks the outfit unless nothing else works.

## Styling moves (how a big shirt can still work)

For the main top the engine tries combinations of:
- **Tuck**: a long hem stops mattering. Not offered for hoodies, knits, jackets or traditional wear.
  A very roomy shirt loses a little score because it bunches.
- **Half-tuck**: front only, casual outfits only.
- **Roll the sleeves**: hides about 3 cm of excess on a roomy shirt.
- **Wear it oversized on purpose**: judges the roomy top as an intentional oversized shape, **only if the
  bottom is not also baggy**. One big piece needs a straighter one to balance it.

The engine scores the outfit with each combination and keeps the best. If a move does not improve the score, it
is not shown. The winning moves appear as the first reasons ("Tuck the shirt into the chinos").

## Looks and rules

A look (old money, streetwear, alté, 70s, Japanese casual...) is a **rule card** in `frontend/src/data/looks.js`:
dressiness range, core and accent colours, fabrics, patterns, piece and shoe words it likes or avoids, and a fit
range. Garments are never tagged with a look. The engine reads colour, material, pattern, type, fit and
dressiness from the garment and checks them against the card. Cards are starting points drawn from public style
guides and are meant to be edited.

## Choosing what to show

Outfits are sorted by score (plus a small, capped nudge from More/Less taps). The best is shown first. The two
alternates must share at most one piece with the best pick and each other, so the three feel different.

## What it cannot do yet

- It does not read photos. Colour and pattern from a photo is planned.
- It does not see a garment's real length, so tuck and hem advice rests on the size label and the optional taps.
- Custom user rulesets are not built; rules live in code files.
- Open-layer styling (a shirt worn open over a tee) is not modelled.

## Measurements: typical by default, yours when you give them

The app is for everyone, so no measurement is required. For each number a rule needs, it uses the first of these that exists:

1. the measurement you entered (on you, in Profile, or on the garment, in the add-clothing form under "Measurements of this piece": inseam, sleeve shoulder-seam-to-cuff, collar size),
2. a typical value for your height (average adult proportions: inseam to ankle is about 44.5% of height, back of neck to wrist about 50%),
3. a typical value for the garment's size label (neck and sleeve lengths averaged from two retailers' size guides, standard 81 cm trouser length),
4. nothing: the rule stays silent. It never guesses without a starting point.

Typical numbers are averages, so the rules only flag **clear gaps**: a collar more than 2.5 in roomier than your neck, sleeves more than 5 cm past the wrist (or 4 cm short), trousers more than 5 cm short or 6 cm long. When the number was typical and not measured, the message says so ("check the label").

With no neck measurement the app assumes the neck of the shirt size you said fits you, so a usual-size shirt is never flagged. A measured neck replaces that.

Chest, waist and shoulder measurements do not change the fit score. Fit comes from your usual size, which already reflects how the brands you buy actually fit. A tape against a size chart would be less accurate because brands do not follow charts. Proportion tags you pick (longer torso, shorter legs) give tucking a small bonus.

Known limits: the typical figures are for adult men's sizing; women's proportions and sizing differ, so for them the typical-value rules are less reliable until they enter measurements.
