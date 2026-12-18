# Golden outfit set (draft)

Hand-judged outfits from the real wardrobe. They are **not** derived from the engine's own scoring rules, so they can catch it being wrong.

**How to review:** for each row reply `yes` (I agree with the verdict), `no` (I disagree), or change it. Disputed rows need your call.

| ID | Occasion | Pieces | Verdict | Principle | Why | Agree? |
|---|---|---|---|---|---|---|
| H1 | home | Dark Grey and Burgundy Henley T-Shirt + Brown and Beige Cross-Print Sweatpants + Navy-dark blue crocs | **good** | one statement piece | Burgundy-grey henley and brown sweatpants sit in the same warm family. The cross-print sweatpants are the only loud piece, and crocs are right for home. | |
| H2 | home | Black Credit Typography Graphic T-Shirt + Black Athletic Shorts with White Drawstring + Navy-dark blue crocs | **good** | tonal outfit, one graphic | Black tee, black shorts, dark crocs. Tonal, and the typography tee is the only graphic. | |
| H3 | home | Black Credit Typography Graphic T-Shirt + Brown and Beige Cross-Print Sweatpants + Black Double-Buckle Cork Sandals | **bad** | one statement piece | Graphic tee plus graphic cross-print sweatpants: two things competing for attention. | |
| H4 | home | Dark Grey and Burgundy Henley T-Shirt + Brown and Beige Cross-Print Sweatpants + Black Leather Penny Loafers | **bad** | shoe formality should match the outfit | Dress loafers with a henley and sweatpants look like a mistake, not a choice. | |
| H5 | home | Brown Puma Graphic T-Shirt + Brown and Beige Cross-Print Sweatpants + Navy-dark blue crocs | **bad** | tonal brown vs two graphics | Brown Puma tee with brown sweatpants is tonal, which helps, but both carry graphics. Could go either way. | |
| C1 | court | Green Athletic Polo Shirt + Black Athletic Shorts with White Drawstring + White and Black Contrast Sneakers | **good** | sportswear matches sportswear | Green athletic polo, black shorts, white sneakers. Functional, clean, one colour accent. | |
| C2 | court | Black Athletic Polo Shirt with Logo + Orange Athletic Shorts with White Stripes + White and Black Contrast Sneakers | **good** | black plus one bright accent | Black athletic polo with orange shorts and white sneakers. Classic sport pairing, and both pieces are your true L. | |
| C3 | court | Black Credit Typography Graphic T-Shirt + Orange Athletic Shorts with White Stripes + Black Cross-Strap Buckle Sandals | **good** | black plus one bright accent | Black tee, orange shorts, sandals: easy chilling outfit with one bright piece. | |
| C4 | court | White Long-Sleeve Henley Shirt + Black Athletic Shorts with White Drawstring + White and Black Contrast Sneakers | **good** | monochrome with white | White henley, black shorts, white sneakers. Simple and sharp. | |
| C5 | court | Navy Blue Striped Polo Shirt with White Collar + Orange Athletic Shorts with White Stripes + White and Black Contrast Sneakers | **bad** | avoid two competing patterns | Navy striped polo with white-striped orange shorts: two stripes fighting. | |
| C6 | court | Black Athletic Polo Shirt with Logo + Black Athletic Shorts with White Drawstring + Black Leather Penny Loafers | **bad** | shoe formality should match the outfit | Dress loafers with athletic shorts. | |
| C7 | court | Yellow Golden Jubilee Polo Shirt + Orange Athletic Shorts with White Stripes + White and Black Contrast Sneakers | **bad** | avoid stacking two brights | Yellow polo with orange shorts: warm and related, but very loud, and the polo is XL. | |
| F1 | everyday | White Long-Sleeve Henley Shirt + Blue Tie-Dye Cargo Joggers + White and Black Contrast Sneakers | **good** | one statement piece | Rael's favourite. Tie-dye joggers are the only statement, white henley and sneakers pick up the white in the dye. | |
| F2 | everyday | White Long-Sleeve Henley Shirt + Blue Tie-Dye Cargo Joggers + Black Double-Buckle Cork Sandals | **good** | one statement piece | Same outfit with black sandals instead of sneakers. Black grounds the blue, still casual. | |
| F3 | everyday | Light Blue Tropical Print Button-Up Shirt + Blue Tie-Dye Cargo Joggers + White and Black Contrast Sneakers | **bad** | one statement piece | Tropical print shirt with tie-dye joggers: two loud patterns. | |
| G1 | church | White Button-Up Shirt + Black Straight-Leg Trousers + Black Leather Penny Loafers | **good** | classic neutral combination | White shirt, black trousers, black loafers. Cannot go wrong, and you own all three. | |
| G2 | church | Light Blue Button-Up Dress Shirt + Khaki Regular-Fit Chinos + Black Leather Penny Loafers | **good** | blue and khaki are a safe pair | Light blue shirt with khaki chinos. Black loafers are slightly off (brown is standard) but fine. | |
| G3 | church | Green Patterned Traditional African Print Tunic + Black Straight-Leg Trousers + Black Leather Penny Loafers | **good** | patterned top, plain dark bottom | African print tunic is the statement, black trousers and loafers stay quiet. | |
| G4 | church | Light Blue Button-Up Dress Shirt + Black relaxed trousers + Black Leather Penny Loafers | **good** | plain shirt with dark wide trousers | Light blue shirt over black relaxed trousers. Wide-leg trousers suit your long legs. | |
| G5 | church | Cream and Brown Colorblock Short-Sleeve Shirt + Black Distressed Straight-Leg Jeans + Black Leather Penny Loafers | **good** | neutral colours | Cream-and-brown shirt with black jeans and loafers. Neutral palette, smart enough. | |
| G6 | church | White Button-Up Shirt + Black Distressed Straight-Leg Jeans + Black Cross-Strap Buckle Sandals | **good** | dress down, keep it clean | White shirt, black jeans, black sandals. Casual but tidy. | |
| G7 | church | White Button-Up Shirt + Brown and Beige Cross-Print Sweatpants + Black Leather Penny Loafers | **bad** | formality should match across the outfit | Dress shirt and loafers with graphic sweatpants. | |
| G8 | church | Light Blue Button-Up Dress Shirt + Khaki Regular-Fit Chinos + Navy-dark blue crocs | **bad** | shoe formality should match the outfit | Crocs with a dress shirt and chinos. The shoes undo the outfit. | |
| G9 | church | Green Athletic Polo Shirt + Black Straight-Leg Trousers + Black Leather Penny Loafers | **bad** | sportswear with dress pieces | Athletic polo with trousers and loafers mixes two dress codes. | |
| G10 | church | Light Blue Tropical Print Button-Up Shirt + Black Straight-Leg Trousers + Black Leather Penny Loafers | **bad** | one statement piece, but tropical print is casual | Statement print shirt on plain dark trousers, but the shirt reads beach, not church. | |

## Status

All verdicts confirmed by Rael. He rejected the three formerly disputed outfits (H5, C7, G10), so they now count as bad.

## The test (`frontend/src/tests/golden.test.js`)

Inside each occasion (home, court, everyday, church), every good outfit must score above every bad one. Availability is ignored. The profile is Rael's: usual size L, relaxed fit on tops and bottoms.

## What the first run found, and what changed

- "Church or event" expected formal clothes (formality 0.75), so jeans and sandals were blocked outright. Rael's church is smart-casual, so the target is now 0.55 with more tolerance.
- Nothing penalised crocs with a dress shirt, or loafers with gym shorts, or an athletic polo with trousers. Added: rubber shoes against dressy outfits, loafers against very casual outfits, and a top/bottom dress-code gap check.
- A black logo tee no longer counts as a "loud" piece, but two graphic pieces together do.
- A clear craft mistake now takes points off directly instead of being averaged into 8% of the score.
- Fit values were uncalibrated, and the first run used a "regular" fit preference. Rael's real preference is relaxed.

## Body measurements in the engine

The golden profile now includes Rael's neck (13.84 in), so the collar rule is part of what the set checks.
