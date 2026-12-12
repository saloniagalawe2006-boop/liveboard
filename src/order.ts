import type { Card } from './types';

const GAP = 1000;

// Do cards ke beech ka order nikalta hai.
// before = upar wala card, after = neeche wala card (null ho sakta hai)
export function orderBetween(
    before: Card | undefined,
    after: Card | undefined
): number {
    if (!before && !after) return GAP;
    if (!before && after) return after.order - GAP;
    if (before && !after) return before.order + GAP;
    return (before!.order + after!.order) / 2;
}