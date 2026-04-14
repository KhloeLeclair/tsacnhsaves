/**
 * Villager data reader.
 * Ported from NHSE.Core Villager2
 */

import { readString, readU8, readU16LE } from '../util/binary.js';
import type { VillagerPersonality } from './enums.js';

/** Size of a Villager2 structure (used in save format 1.5+). */
export const VILLAGER2_SIZE = 0x13230;
/** Size of a Villager1 structure (used in save format 1.0-1.4). */
export const VILLAGER1_SIZE = 0x12ab0;
/** Number of player memory slots per villager. */
export const VILLAGER_MEMORY_COUNT = 8;
/** Size of a GSaveMemory structure. */
export const GSAVE_MEMORY_SIZE = 0x5f0;

export interface VillagerData {
	species: number;
	variant: number;
	personality: VillagerPersonality;
	catchPhrase: string;
	birthType: number;
	inducementType: number;
	moveType: number;
	movingOut: boolean;
	gender: number;
	diyRecipeIndex: number;
	eventFlags: number[];
	memories: VillagerMemory[];
}

export interface VillagerMemory {
	townId: number;
	townName: string;
	playerId: number;
	playerName: string;
	friendship: number;
	nickname: string;
}

/**
 * Read a Villager2 structure (format 1.5+).
 */
export function readVillager2(data: Uint8Array, offset: number): VillagerData {
	const species = readU8(data, offset);
	const variant = readU8(data, offset + 1);
	const personality = readU8(data, offset + 2) as VillagerPersonality;

	// Read memories
	const memories: VillagerMemory[] = [];
	for (let i = 0; i < VILLAGER_MEMORY_COUNT; i++) {
		const memOfs = offset + 0x4 + i * GSAVE_MEMORY_SIZE;
		memories.push(readVillagerMemory(data, memOfs));
	}

	const catchPhrase = readString(data, offset + 0x10768 + 0x2c, 12);

	const birthType = readU8(data, offset + 0x12678);
	const inducementType = readU8(data, offset + 0x12679);
	const moveType = readU8(data, offset + 0x1267a);
	const movingOut = (moveType & 1) !== 0;

	// Event flags: 256 uint16 values
	const eventFlags: number[] = [];
	for (let i = 0; i < 256; i++) {
		eventFlags.push(readU16LE(data, offset + 0x1267c + i * 2));
	}

	const diyRecipeIndex = readU16LE(data, offset + 0x13154);
	const gender = Math.floor(personality / 4) & 1;

	return {
		species,
		variant,
		personality,
		catchPhrase,
		birthType,
		inducementType,
		moveType,
		movingOut,
		gender,
		diyRecipeIndex,
		eventFlags,
		memories,
	};
}

/**
 * Read a Villager1 structure (format 1.0-1.4).
 */
export function readVillager1(data: Uint8Array, offset: number): VillagerData {
	const species = readU8(data, offset);
	const variant = readU8(data, offset + 1);
	const personality = readU8(data, offset + 2) as VillagerPersonality;

	const memories: VillagerMemory[] = [];
	for (let i = 0; i < VILLAGER_MEMORY_COUNT; i++) {
		const memOfs = offset + 0x4 + i * GSAVE_MEMORY_SIZE;
		memories.push(readVillagerMemory(data, memOfs));
	}

	// Villager1 has slightly different offsets for later fields
	const catchPhrase = readString(data, offset + 0x10024 + 0x2c, 12);

	const birthType = readU8(data, offset + 0x11f30);
	const inducementType = readU8(data, offset + 0x11f31);
	const moveType = readU8(data, offset + 0x11f32);
	const movingOut = (moveType & 1) !== 0;

	const eventFlags: number[] = [];
	for (let i = 0; i < 256; i++) {
		eventFlags.push(readU16LE(data, offset + 0x11f34 + i * 2));
	}

	const diyRecipeIndex = readU16LE(data, offset + 0x12a0c);
	const gender = Math.floor(personality / 4) & 1;

	return {
		species,
		variant,
		personality,
		catchPhrase,
		birthType,
		inducementType,
		moveType,
		movingOut,
		gender,
		diyRecipeIndex,
		eventFlags,
		memories,
	};
}

function readVillagerMemory(data: Uint8Array, offset: number): VillagerMemory {
	return {
		townId: readU16LE(data, offset) | (readU16LE(data, offset + 2) << 16),
		townName: readString(data, offset + 0x04, 10),
		playerId: readU16LE(data, offset + 0x1c) | (readU16LE(data, offset + 0x1e) << 16),
		playerName: readString(data, offset + 0x20, 10),
		friendship: readU8(data, offset + 0x42),
		nickname: readString(data, offset + 0x138, 10),
	};
}

/**
 * Read the appropriate villager format based on revision index.
 */
export function readVillager(
	data: Uint8Array,
	offset: number,
	revisionIndex: number,
): VillagerData {
	// Villager2 format starts at revision index 13 (1.5.0)
	if (revisionIndex >= 13) {
		return readVillager2(data, offset);
	}
	return readVillager1(data, offset);
}

/** Get the villager size for a given revision. */
export function getVillagerSize(revisionIndex: number): number {
	return revisionIndex >= 13 ? VILLAGER2_SIZE : VILLAGER1_SIZE;
}
