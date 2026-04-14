/**
 * Utility logic for dealing with bitflags in a byte array.
 * Ported from NHSE.Core FlagUtil
 */

export function getFlag(data: Uint8Array, offset: number, bitIndex: number): boolean {
	const byteIndex = offset + (bitIndex >> 3);
	const mask = 1 << (bitIndex & 7);
	return (data[byteIndex]! & mask) !== 0;
}

export function setFlag(data: Uint8Array, offset: number, bitIndex: number, value: boolean): void {
	const byteOffset = offset + (bitIndex >> 3);
	const bit = bitIndex & 7;
	data[byteOffset] = (data[byteOffset]! & ~(1 << bit)) | ((value ? 1 : 0) << bit);
}
