# 17: Adventurer portraits

**What to build:** Each of the 78 original adventurers shows its own character portrait on its card, replacing the per-Suit portrait from ticket 15. Portraits are original Night Bazaar art (ADR 0002), drawn as inline SVG in code with the shared pieces ticket 15 built, and follow `docs/art-direction.md`, so the set reads as one family.

**Blocked by:** 13, 15

**Status:** ready-for-agent

- [ ] Every adventurer in the data file has its own portrait, shown in the card's portrait area at normal, mini and enlarged size
- [ ] Portraits are built from the shared pieces in `packages/client/src/components/SuitPortrait.tsx` (backdrop, head, torso, shading and prop helpers) and follow the art direction brief: same proportions, line weight, light direction and palette roles
- [ ] An adventurer's first Suit still reads from its headwear, prop and backdrop tint, and no two adventurers of the same Suit share a silhouette at mini size
- [ ] The portrait gallery (`?gallery`) shows all 78 on both sizes, and they have been looked at there
- [ ] An adventurer with no portrait yet falls back to its Suit's portrait, so the set can land in batches

## Comments

Decided on 2026-12-09: portraits are SVG drawn in code, the same way as the six Suit portraits, not generated images or supplied art. Reasons: the style matches what is already on the cards, there is no cost per image, and nothing needs a licence record.

Notes for whoever builds it:

- Start from each adventurer's Thai name and Suits in the ticket 13 data; the name should suggest the character.
- Work one Suit at a time (about 13 adventurers each) and review each batch in the gallery before the next, so drift is caught early.
- Known weak spot to avoid repeating: the Mercenaries and Smiths Suit portraits both hold a hammer and are told apart mostly by headwear at mini size.
- The `create-game-assets` skill (user level) has a checklist for keeping a family of assets consistent; its raster and 3D parts do not apply.
