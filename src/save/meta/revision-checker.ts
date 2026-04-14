/**
 * Logic for detecting save file revisions.
 * Ported from NHSE.Core RevisionChecker
 */

import type { FileHashInfo } from '../../hashing/file-hash-info.js';
import * as HR from '../../hashing/file-hash-revision.js';
import type { FileHeaderInfo } from './file-header-info.js';
import { fileHeaderEquals } from './file-header-info.js';

export interface SaveFileSizes {
	main: number;
	personal: number;
	photoStudioIsland: number;
	postBox: number;
	profile: number;
	whereAreN: number;
}

function sizes(
	main: number,
	personal: number,
	photo: number,
	postBox: number,
	profile: number,
	whereAreN = 0,
): SaveFileSizes {
	return { main, personal, photoStudioIsland: photo, postBox, profile, whereAreN };
}

const sizesByRevision: SaveFileSizes[] = [
	sizes(0xac0938, 0x6bc50, 0x263b4, 0xb44580, 0x69508), // 1.0.0
	sizes(0xac2aa0, 0x6bed0, 0x263c0, 0xb44590, 0x69560), // 1.1.0
	sizes(0xacecd0, 0x6d6c0, 0x2c9c0, 0xb44590, 0x69560), // 1.2.0
	sizes(0xaced80, 0x6d6d0, 0x2c9c0, 0xb44590, 0x69560), // 1.3.0
	sizes(0xb05790, 0x74420, 0x2c9c0, 0xb44590, 0x69560), // 1.4.0
	sizes(0xb20750, 0x76390, 0x2c9c0, 0xb44590, 0x69560), // 1.5.0
	sizes(0xb258e0, 0x76cf0, 0x2c9c0, 0xb44590, 0x69560), // 1.6.0
	sizes(0x849c30, 0x64140, 0x2c9c0, 0x47430, 0x69560), // 1.7.0
	sizes(0x849c30, 0x64140, 0x2c9c0, 0x47430, 0x69560), // 1.8.0
	sizes(0x86d560, 0x64160, 0x2c9c0, 0x47430, 0x69560), // 1.9.0
	sizes(0x86d570, 0x64160, 0x2c9d0, 0x47430, 0x69560), // 1.10.0
	sizes(0x86d570, 0x64160, 0x2c9d0, 0x47430, 0x69560), // 1.11.0
	sizes(0x8f1bb0, 0x6a520, 0x2f650, 0x47430, 0x69560, 0xb8a4e0), // 2.0.0
	sizes(0x9b0e90, 0x74a40, 0x2f650, 0x47430, 0x69560, 0xb8a4e0), // 3.0.0
];

const revisionInfo: FileHeaderInfo[] = [
	{ major: 0x00067, minor: 0x0006f, headerRevision: 0, unk1: 2, saveRevision: 0, unk2: 2 }, // 1.0.0
	{ major: 0x0006d, minor: 0x00078, headerRevision: 0, unk1: 2, saveRevision: 1, unk2: 2 }, // 1.1.0
	{ major: 0x0006d, minor: 0x00078, headerRevision: 0, unk1: 2, saveRevision: 2, unk2: 2 }, // 1.1.1
	{ major: 0x0006d, minor: 0x00078, headerRevision: 0, unk1: 2, saveRevision: 3, unk2: 2 }, // 1.1.2
	{ major: 0x0006d, minor: 0x00078, headerRevision: 0, unk1: 2, saveRevision: 4, unk2: 2 }, // 1.1.3
	{ major: 0x0006d, minor: 0x00078, headerRevision: 0, unk1: 2, saveRevision: 5, unk2: 2 }, // 1.1.4
	{ major: 0x20006, minor: 0x20008, headerRevision: 0, unk1: 2, saveRevision: 6, unk2: 2 }, // 1.2.0
	{ major: 0x20006, minor: 0x20008, headerRevision: 0, unk1: 2, saveRevision: 7, unk2: 2 }, // 1.2.1
	{ major: 0x40002, minor: 0x40008, headerRevision: 0, unk1: 2, saveRevision: 8, unk2: 2 }, // 1.3.0
	{ major: 0x40002, minor: 0x40008, headerRevision: 0, unk1: 2, saveRevision: 9, unk2: 2 }, // 1.3.1
	{ major: 0x50001, minor: 0x5000b, headerRevision: 0, unk1: 2, saveRevision: 10, unk2: 2 }, // 1.4.0
	{ major: 0x50001, minor: 0x5000b, headerRevision: 0, unk1: 2, saveRevision: 11, unk2: 2 }, // 1.4.1
	{ major: 0x50001, minor: 0x5000b, headerRevision: 0, unk1: 2, saveRevision: 12, unk2: 2 }, // 1.4.2
	{ major: 0x60001, minor: 0x6000c, headerRevision: 0, unk1: 2, saveRevision: 13, unk2: 2 }, // 1.5.0
	{ major: 0x60001, minor: 0x6000c, headerRevision: 0, unk1: 2, saveRevision: 14, unk2: 2 }, // 1.5.1
	{ major: 0x70001, minor: 0x70006, headerRevision: 0, unk1: 2, saveRevision: 15, unk2: 2 }, // 1.6.0
	{ major: 0x74001, minor: 0x74005, headerRevision: 0, unk1: 2, saveRevision: 16, unk2: 2 }, // 1.7.0
	{ major: 0x78001, minor: 0x78001, headerRevision: 0, unk1: 2, saveRevision: 17, unk2: 2 }, // 1.8.0
	{ major: 0x7c001, minor: 0x7c006, headerRevision: 0, unk1: 2, saveRevision: 18, unk2: 2 }, // 1.9.0
	{ major: 0x7d001, minor: 0x7d004, headerRevision: 0, unk1: 2, saveRevision: 19, unk2: 2 }, // 1.10.0
	{ major: 0x7e001, minor: 0x7e001, headerRevision: 0, unk1: 2, saveRevision: 20, unk2: 2 }, // 1.11.0
	{ major: 0x7e001, minor: 0x7e001, headerRevision: 0, unk1: 2, saveRevision: 21, unk2: 2 }, // 1.11.1
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 22, unk2: 2 }, // 2.0.0
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 23, unk2: 2 }, // 2.0.1
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 24, unk2: 2 }, // 2.0.2
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 25, unk2: 2 }, // 2.0.3
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 26, unk2: 2 }, // 2.0.4
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 27, unk2: 2 }, // 2.0.5
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 28, unk2: 2 }, // 2.0.6
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 29, unk2: 2 }, // 2.0.7
	{ major: 0x80009, minor: 0x80085, headerRevision: 0, unk1: 2, saveRevision: 30, unk2: 2 }, // 2.0.8
	{ major: 0xa0002, minor: 0xa0028, headerRevision: 0, unk1: 2, saveRevision: 31, unk2: 2 }, // 3.0.0
	{ major: 0xa0002, minor: 0xa0028, headerRevision: 0, unk1: 2, saveRevision: 32, unk2: 2 }, // 3.0.1
];

/** Maps revision index → size table index */
const sizeMap = [
	0, 1, 1, 1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 7, 8, 9, 10, 11, 11, 12, 12, 12, 12, 12, 12, 12,
	12, 12, 13, 13,
];

/** Maps revision index → hash info */
const hashMap: FileHashInfo[] = [
	HR.REV_100,
	HR.REV_110,
	HR.REV_110,
	HR.REV_110,
	HR.REV_110,
	HR.REV_110,
	HR.REV_120,
	HR.REV_120,
	HR.REV_130,
	HR.REV_130,
	HR.REV_140,
	HR.REV_140,
	HR.REV_140,
	HR.REV_150,
	HR.REV_150,
	HR.REV_160,
	HR.REV_170,
	HR.REV_180,
	HR.REV_190,
	HR.REV_1100,
	HR.REV_1110,
	HR.REV_1110,
	HR.REV_200,
	HR.REV_200,
	HR.REV_200,
	HR.REV_200,
	HR.REV_200,
	HR.REV_200,
	HR.REV_200,
	HR.REV_200,
	HR.REV_200,
	HR.REV_300,
	HR.REV_300,
];

export function getKnownRevisionIndex(info: FileHeaderInfo): number {
	return revisionInfo.findIndex((r) => fileHeaderEquals(r, info));
}

export function isRevisionKnown(info: FileHeaderInfo): boolean {
	return getKnownRevisionIndex(info) >= 0;
}

export function getSizeInfo(revisionIndex: number): SaveFileSizes {
	return sizesByRevision[sizeMap[revisionIndex]!]!;
}

export function getHashInfo(revisionIndex: number): FileHashInfo {
	return hashMap[revisionIndex]!;
}

/** Version string for a revision index (e.g., "1.0.0", "3.0.1"). */
export function getVersionString(revisionIndex: number): string {
	const names = [
		'1.0.0',
		'1.1.0',
		'1.1.1',
		'1.1.2',
		'1.1.3',
		'1.1.4',
		'1.2.0',
		'1.2.1',
		'1.3.0',
		'1.3.1',
		'1.4.0',
		'1.4.1',
		'1.4.2',
		'1.5.0',
		'1.5.1',
		'1.6.0',
		'1.7.0',
		'1.8.0',
		'1.9.0',
		'1.10.0',
		'1.11.0',
		'1.11.1',
		'2.0.0',
		'2.0.1',
		'2.0.2',
		'2.0.3',
		'2.0.4',
		'2.0.5',
		'2.0.6',
		'2.0.7',
		'2.0.8',
		'3.0.0',
		'3.0.1',
	];
	return names[revisionIndex] ?? 'Unknown';
}
