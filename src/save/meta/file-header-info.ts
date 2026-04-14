/**
 * Metadata stored in a file's header, indicating revision information.
 * Ported from NHSE.Core
 */

import { readU16LE, readU32LE } from '../../util/binary.js';

export const FILE_HEADER_SIZE = 0x40;

export interface FileHeaderInfo {
	major: number;
	minor: number;
	unk1: number;
	headerRevision: number;
	unk2: number;
	saveRevision: number;
}

export function readFileHeaderInfo(data: Uint8Array): FileHeaderInfo {
	return {
		major: readU32LE(data, 0x00),
		minor: readU32LE(data, 0x04),
		unk1: readU16LE(data, 0x08),
		headerRevision: readU16LE(data, 0x0a),
		unk2: readU16LE(data, 0x0c),
		saveRevision: readU16LE(data, 0x0e),
	};
}

export function fileHeaderEquals(a: FileHeaderInfo, b: FileHeaderInfo): boolean {
	return (
		a.major === b.major &&
		a.minor === b.minor &&
		a.unk1 === b.unk1 &&
		a.headerRevision === b.headerRevision &&
		a.unk2 === b.unk2 &&
		a.saveRevision === b.saveRevision
	);
}
