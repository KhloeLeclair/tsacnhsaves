/**
 * Museum collection data.
 * Ported from NHSE.Core
 */

import { readI32LE } from '../util/binary.js';
import { ITEM_SIZE, type Item, readItem } from './item.js';

export const MUSEUM_SIZE = 0x3404;
export const MUSEUM_ENTRY_COUNT = 1024;

export interface MuseumData {
	level: number;
	items: Item[];
	donorFlags: Uint8Array;
}

export function readMuseum(data: Uint8Array, offset: number): MuseumData {
	const level = readI32LE(data, offset);
	const items: Item[] = [];
	for (let i = 0; i < MUSEUM_ENTRY_COUNT; i++) {
		items.push(readItem(data, offset + 0x1004 + i * ITEM_SIZE));
	}
	const donorFlags = data.slice(offset + 0x3004, offset + 0x3004 + 0x400);
	return { level, items, donorFlags };
}

/** Returns the set of item IDs that have been donated to the museum. */
export function getDonatedItemIds(museum: MuseumData): Set<number> {
	const donated = new Set<number>();
	for (const item of museum.items) {
		if (item.itemId !== 0xfffe) {
			donated.add(item.itemId);
		}
	}
	return donated;
}
