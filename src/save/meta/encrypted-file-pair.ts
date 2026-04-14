/**
 * Handles decryption and hash validation of an encrypted save file pair.
 * Ported from NHSE.Core EncryptedFilePair
 */

import { decrypt } from '../../encryption/encryption.js';
import { getFileByName } from '../../hashing/file-hash-info.js';
import { hashRegionBegin, hashRegionEnd } from '../../hashing/file-hash-region.js';
import { murmur3 } from '../../hashing/murmur3.js';
import { readU32LE } from '../../util/binary.js';
import { FILE_HEADER_SIZE, type FileHeaderInfo, readFileHeaderInfo } from './file-header-info.js';
import { getHashInfo, getKnownRevisionIndex } from './revision-checker.js';

export interface DecryptedFilePair {
	data: Uint8Array;
	header: Uint8Array;
	info: FileHeaderInfo;
	nameData: string;
}

/**
 * Loads and decrypts a file pair (e.g., main.dat + mainHeader.dat).
 */
export async function loadFilePair(
	files: Map<string, Uint8Array>,
	name: string,
	basePath: string = '',
): Promise<DecryptedFilePair> {
	const nameData = `${name}.dat`;
	const nameHeader = `${name}Header.dat`;

	const headerPath = basePath ? `${basePath}/${nameHeader}` : nameHeader;
	const dataPath = basePath ? `${basePath}/${nameData}` : nameData;

	const headerRaw = files.get(headerPath);
	const dataRaw = files.get(dataPath);

	if (!headerRaw || !dataRaw) {
		throw new Error(`Missing file pair: ${dataPath} / ${headerPath}`);
	}

	const decryptedData = await decrypt(headerRaw, dataRaw);
	const info = readFileHeaderInfo(headerRaw.subarray(0, FILE_HEADER_SIZE));

	return { data: decryptedData, header: headerRaw, info, nameData };
}

/**
 * Returns the list of hash regions that have invalid hashes.
 */
export function getInvalidHashes(
	pair: DecryptedFilePair,
): Array<{ hashOffset: number; expected: number; actual: number }> {
	const rev = getKnownRevisionIndex(pair.info);
	if (rev < 0) return [];

	const hashInfo = getHashInfo(rev);
	const details = getFileByName(hashInfo, pair.nameData);
	if (!details) return [];

	const invalid: Array<{ hashOffset: number; expected: number; actual: number }> = [];
	for (const region of details.hashRegions) {
		const begin = hashRegionBegin(region);
		const end = hashRegionEnd(region);
		const actual = murmur3(pair.data.subarray(begin, end));
		const expected = readU32LE(pair.data, region.hashOffset);
		if (actual !== expected) {
			invalid.push({ hashOffset: region.hashOffset, expected, actual });
		}
	}
	return invalid;
}
