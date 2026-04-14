/**
 * Reaction wheel / learned reactions reader.
 * Ported from NHSE.Core GSavePlayerManpu / GSavePlayerManpu15
 */

import { readU8 } from '../util/binary.js';
import { Reaction } from './enums.js';

/** GSavePlayerManpu (1.0-1.4): 64 slots. */
export const MANPU_SIZE = 0x88;
/** GSavePlayerManpu15 (1.5+): 256 slots. */
export const MANPU15_SIZE = 0x208;

export interface ReactionData {
	/** All learned reaction IDs. */
	learned: Reaction[];
	/** The 8 reactions on the reaction wheel. */
	wheel: Reaction[];
	/** Whether each learned reaction is "new" (not yet viewed). */
	newFlags: boolean[];
}

/**
 * Read reactions for format 1.5+ (256 slots).
 */
export function readReactions15(data: Uint8Array, offset: number): ReactionData {
	const learned: Reaction[] = [];
	for (let i = 0; i < 256; i++) {
		learned.push(readU8(data, offset + i) as Reaction);
	}

	const wheel: Reaction[] = [];
	for (let i = 0; i < 8; i++) {
		wheel.push(readU8(data, offset + 256 + i) as Reaction);
	}

	const newFlags: boolean[] = [];
	for (let i = 0; i < 256; i++) {
		newFlags.push(readU8(data, offset + 256 + 8 + i) !== 0);
	}

	return { learned, wheel, newFlags };
}

/**
 * Read reactions for format 1.0-1.4 (64 slots).
 */
export function readReactions(data: Uint8Array, offset: number): ReactionData {
	const learned: Reaction[] = [];
	for (let i = 0; i < 64; i++) {
		learned.push(readU8(data, offset + i) as Reaction);
	}

	const wheel: Reaction[] = [];
	for (let i = 0; i < 8; i++) {
		wheel.push(readU8(data, offset + 64 + i) as Reaction);
	}

	const newFlags: boolean[] = [];
	for (let i = 0; i < 64; i++) {
		newFlags.push(readU8(data, offset + 64 + 8 + i) !== 0);
	}

	return { learned, wheel, newFlags };
}

/**
 * Read reactions based on revision index.
 */
export function readReactionsForRevision(
	data: Uint8Array,
	offset: number,
	revisionIndex: number,
): ReactionData {
	// GSavePlayerManpu15 starts at revision 13 (1.5.0)
	if (revisionIndex >= 13) {
		return readReactions15(data, offset);
	}
	return readReactions(data, offset);
}

/** Get the set of non-None learned reactions. */
export function getLearnedReactions(reactions: ReactionData): Set<Reaction> {
	const set = new Set<Reaction>();
	for (const r of reactions.learned) {
		if (r !== Reaction.None) set.add(r);
	}
	return set;
}
