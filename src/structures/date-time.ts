/**
 * Game date/time structures.
 * Ported from NHSE.Core GSaveDate, GSaveTime, GSaveDateMD
 */

import { readU8, readU16LE } from '../util/binary.js';

export const GSAVE_DATE_SIZE = 4;
export const GSAVE_TIME_SIZE = 8;
export const GSAVE_DATE_MD_SIZE = 2;

export interface GSaveDate {
	year: number;
	month: number;
	day: number;
}

export interface GSaveTime {
	year: number;
	month: number;
	day: number;
	hour: number;
	minute: number;
	second: number;
}

export interface GSaveDateMD {
	month: number;
	day: number;
}

export function readGSaveDate(data: Uint8Array, offset: number): GSaveDate {
	return {
		year: readU16LE(data, offset),
		month: readU8(data, offset + 2),
		day: readU8(data, offset + 3),
	};
}

export function readGSaveTime(data: Uint8Array, offset: number): GSaveTime {
	return {
		year: readU16LE(data, offset),
		month: readU8(data, offset + 2),
		day: readU8(data, offset + 3),
		hour: readU8(data, offset + 4),
		minute: readU8(data, offset + 5),
		second: readU8(data, offset + 6),
	};
}

export function readGSaveDateMD(data: Uint8Array, offset: number): GSaveDateMD {
	return {
		month: readU8(data, offset),
		day: readU8(data, offset + 1),
	};
}

export function isDateEmpty(date: GSaveDate): boolean {
	return date.year === 0 && date.month === 0 && date.day === 0;
}

export function formatDate(date: GSaveDate): string {
	if (isDateEmpty(date)) return '';
	return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
}

export function formatTime(time: GSaveTime): string {
	return `${time.year}-${String(time.month).padStart(2, '0')}-${String(time.day).padStart(2, '0')} ${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}:${String(time.second).padStart(2, '0')}`;
}
