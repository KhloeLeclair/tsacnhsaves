/**
 * Building structure reader.
 * Ported from NHSE.Core Building
 */

import { readU8, readU16LE } from '../util/binary.js';

export const BUILDING_SIZE = 0x14;

export interface Building {
	buildingType: number;
	x: number;
	y: number;
	angle: number;
	bit: number;
	type: number;
	typeArg: number;
	uniqueId: number;
}

export function readBuilding(data: Uint8Array, offset: number): Building {
	return {
		buildingType: readU16LE(data, offset),
		x: readU16LE(data, offset + 0x02),
		y: readU16LE(data, offset + 0x04),
		angle: readU8(data, offset + 0x06),
		bit: data[offset + 0x07]!,
		type: readU16LE(data, offset + 0x08),
		typeArg: readU8(data, offset + 0x0a),
		uniqueId: readU16LE(data, offset + 0x0c),
	};
}

export function readBuildings(data: Uint8Array, offset: number, count: number): Building[] {
	const buildings: Building[] = [];
	for (let i = 0; i < count; i++) {
		buildings.push(readBuilding(data, offset + i * BUILDING_SIZE));
	}
	return buildings;
}
