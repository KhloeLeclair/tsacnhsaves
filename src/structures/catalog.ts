/**
 * Item catalog (Nook Shopping / Critterpedia) tracking.
 * Ported from NHSE.Core item collection bit flags.
 */

import { getFlag } from '../util/flags.js';

/**
 * Check if an item ID has been catalogued by the player.
 * @param data The player's personal.dat decrypted data.
 * @param itemCollectBitOffset The ItemCollectBit offset from PersonalOffsets.
 * @param itemId The item ID to check.
 */
export function isItemCatalogued(
	data: Uint8Array,
	itemCollectBitOffset: number,
	itemId: number,
): boolean {
	return getFlag(data, itemCollectBitOffset, itemId);
}

/**
 * Get the set of all catalogued item IDs up to maxId.
 */
export function getCataloguedItems(
	data: Uint8Array,
	itemCollectBitOffset: number,
	maxId: number,
): Set<number> {
	const catalogued = new Set<number>();
	for (let i = 0; i < maxId; i++) {
		if (getFlag(data, itemCollectBitOffset, i)) {
			catalogued.add(i);
		}
	}
	return catalogued;
}

/**
 * Check if a specific remake variant has been catalogued.
 * @param data The player's personal.dat decrypted data.
 * @param remakeCollectBitOffset The ItemRemakeCollectBit offset from PersonalOffsets.
 * @param remakeIndex The remake index of the item.
 * @param variant The variant number (0-7).
 */
export function isRemakeVariantCatalogued(
	data: Uint8Array,
	remakeCollectBitOffset: number,
	remakeIndex: number,
	variant: number,
): boolean {
	return getFlag(data, remakeCollectBitOffset, remakeIndex * 8 + variant);
}

/**
 * Get the set of all catalogued remake variant bit indices.
 */
export function getCataloguedRemakeVariants(
	data: Uint8Array,
	remakeCollectBitOffset: number,
	maxRemakeBitFlag: number,
): Set<number> {
	const catalogued = new Set<number>();
	for (let i = 0; i < maxRemakeBitFlag; i++) {
		if (getFlag(data, remakeCollectBitOffset, i)) {
			catalogued.add(i);
		}
	}
	return catalogued;
}

// ---- Known creature/collectible item ID ranges ----

/** Fish item IDs (for Critterpedia fish tracking). */
export const FISH_IDS = [
	// Base fish
	...range(2215, 2285),
	// Additional fish
	328,
	329,
	...range(3466, 3471),
	...range(4189, 4205),
	5254,
	12514,
];

/** Bug/insect item IDs (for Critterpedia bug tracking). */
export const BUG_IDS = [...range(582, 654), ...range(3477, 3541), 4702, 5157, 5339, 5859, 7374];

/** Sea creature item IDs (for diving collection). */
export const DIVE_IDS = [2620, ...range(2830, 2859), 6920, ...range(7191, 7412), 12968, 13105];

/** Art item IDs (paintings and sculptures). */
export const ART_IDS = [...range(2, 79), ...range(1331, 1347), ...range(12533, 12630)];

/** Fossil item IDs. */
export const FOSSIL_IDS = [...range(169, 304), ...range(4651, 4700), 7251];

function range(start: number, endExclusive: number): number[] {
	const r: number[] = [];
	for (let i = start; i < endExclusive; i++) r.push(i);
	return r;
}

/**
 * Count how many items from a given ID list are catalogued.
 */
export function countCatalogued(
	data: Uint8Array,
	itemCollectBitOffset: number,
	itemIds: number[],
): { catalogued: number; total: number } {
	let catalogued = 0;
	for (const id of itemIds) {
		if (isItemCatalogued(data, itemCollectBitOffset, id)) catalogued++;
	}
	return { catalogued, total: itemIds.length };
}
