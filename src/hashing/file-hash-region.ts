/**
 * Specifies the region that a validation hash is calculated over.
 * Ported from NHSE.Core
 */

export interface FileHashRegion {
	/** Offset where the calculated hash is stored. */
	hashOffset: number;
	/** Length of the hashed data. */
	length: number;
}

/** Offset where the data to be hashed starts (hash stored at hashOffset, data follows). */
export function hashRegionBegin(r: FileHashRegion): number {
	return r.hashOffset + 4;
}

/** Offset where the data to be hashed ends (exclusive). */
export function hashRegionEnd(r: FileHashRegion): number {
	return r.hashOffset + 4 + r.length;
}
