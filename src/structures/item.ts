/**
 * 8-byte Item structure used throughout ACNH save data.
 * Ported from NHSE.Core
 */

import { readU16LE, readU32LE } from '../util/binary.js';

export const ITEM_SIZE = 8;
export const ITEM_NONE = 0xfffe;
export const ITEM_EXTENSION = 0xfffd;

export interface Item {
	itemId: number;
	systemParam: number;
	additionalParam: number;
	freeParam: number;
}

export function readItem(data: Uint8Array, offset: number): Item {
	return {
		itemId: readU16LE(data, offset),
		systemParam: data[offset + 2]!,
		additionalParam: data[offset + 3]!,
		freeParam: readU32LE(data, offset + 4),
	};
}

export function readItemArray(data: Uint8Array, offset: number, count: number): Item[] {
	const items: Item[] = [];
	for (let i = 0; i < count; i++) {
		items.push(readItem(data, offset + i * ITEM_SIZE));
	}
	return items;
}

export function isNone(item: Item): boolean {
	return item.itemId === ITEM_NONE;
}

export function isExtension(item: Item): boolean {
	return item.itemId === ITEM_EXTENSION;
}

export function displayItemId(item: Item): number {
	return isExtension(item)
		? readU16LE(new Uint8Array(new Uint32Array([item.freeParam]).buffer), 0)
		: item.itemId;
}

/** Item count for stackable items (lower 16 bits of freeParam). */
export function itemCount(item: Item): number {
	return item.freeParam & 0xffff;
}
