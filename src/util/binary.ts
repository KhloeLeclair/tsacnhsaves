/**
 * Binary reading helpers for working with save data.
 */

export function readU8(data: Uint8Array, offset: number): number {
	return data[offset]!;
}

export function readU16LE(data: Uint8Array, offset: number): number {
	return data[offset]! | (data[offset + 1]! << 8);
}

export function readU32LE(data: Uint8Array, offset: number): number {
	return (
		(data[offset]! |
			(data[offset + 1]! << 8) |
			(data[offset + 2]! << 16) |
			(data[offset + 3]! << 24)) >>>
		0
	);
}

export function readI32LE(data: Uint8Array, offset: number): number {
	return (
		data[offset]! |
		(data[offset + 1]! << 8) |
		(data[offset + 2]! << 16) |
		(data[offset + 3]! << 24)
	);
}

export function readString(data: Uint8Array, offset: number, maxChars: number): string {
	const decoder = new TextDecoder('utf-16le');
	const slice = data.subarray(offset, offset + maxChars * 2);
	const str = decoder.decode(slice);
	const nullIdx = str.indexOf('\0');
	return nullIdx >= 0 ? str.substring(0, nullIdx) : str;
}
