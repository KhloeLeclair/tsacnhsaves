/**
 * Hash details and info for save file validation.
 * Ported from NHSE.Core
 */

import type { FileHashRegion } from './file-hash-region.js';

export interface FileHashDetails {
	fileName: string;
	fileSize: number;
	hashRegions: readonly FileHashRegion[];
}

export interface FileHashInfo {
	files: readonly FileHashDetails[];
}

export function getFileByName(info: FileHashInfo, name: string): FileHashDetails | undefined {
	return info.files.find((f) => f.fileName === name);
}
