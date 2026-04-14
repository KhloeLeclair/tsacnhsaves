/**
 * Turnip (Stalk Market) data.
 * Ported from NHSE.Core TurnipStonk (GSaveShopKabu).
 */

import { readU32LE } from '../util/binary.js';

export const TURNIP_STONK_SIZE = 0x44;

export enum TurnipPattern {
	Fluctuating = 0,
	LargeSpike = 1,
	Decreasing = 2,
	SmallSpike = 3,
}

export interface TurnipPrices {
	sundayAM: number;
	sundayPM: number;
	mondayAM: number;
	mondayPM: number;
	tuesdayAM: number;
	tuesdayPM: number;
	wednesdayAM: number;
	wednesdayPM: number;
	thursdayAM: number;
	thursdayPM: number;
	fridayAM: number;
	fridayPM: number;
	saturdayAM: number;
	saturdayPM: number;
}

export interface TurnipStonk {
	buyPrice: number;
	sellPrices: TurnipPrices;
	pattern: TurnipPattern;
	feverStart: number;
}

export function readTurnipStonk(data: Uint8Array, offset: number): TurnipStonk {
	const u32 = (rel: number) => readU32LE(data, offset + rel);
	return {
		buyPrice: u32(0x00),
		sellPrices: {
			sundayAM: u32(0x04),
			sundayPM: u32(0x08),
			mondayAM: u32(0x0c),
			mondayPM: u32(0x10),
			tuesdayAM: u32(0x14),
			tuesdayPM: u32(0x18),
			wednesdayAM: u32(0x1c),
			wednesdayPM: u32(0x20),
			thursdayAM: u32(0x24),
			thursdayPM: u32(0x28),
			fridayAM: u32(0x2c),
			fridayPM: u32(0x30),
			saturdayAM: u32(0x34),
			saturdayPM: u32(0x38),
		},
		pattern: u32(0x3c) as TurnipPattern,
		feverStart: u32(0x40),
	};
}
