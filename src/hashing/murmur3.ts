/**
 * MurmurHash3 implementation used by Animal Crossing: New Horizons.
 * Ported from NHSE.Core
 *
 * Note: Input data length must be a multiple of 4 bytes.
 */

function scramble(value: number): number {
  // value = (value * 0x16A88000) | ((value * 0xCC9E2D51) >>> 17)
  const lo = Math.imul(value, 0xCC9E2D51) >>> 0;
  const hi = Math.imul(value, 0x16A88000) >>> 0;
  value = (hi | (lo >>> 17)) >>> 0;
  value = Math.imul(value, 0x1B873593) >>> 0;
  return value;
}

function advance(checksum: number, value: number): number {
  checksum = (checksum ^ scramble(value)) >>> 0;
  checksum = ((checksum >>> 19) | (checksum << 13)) >>> 0;
  checksum = (Math.imul(checksum, 5) + 0xE6546B64) >>> 0;
  return checksum;
}

function finalize(checksum: number, length: number): number {
  checksum = (checksum ^ length) >>> 0;
  checksum = (checksum ^ (checksum >>> 16)) >>> 0;
  checksum = Math.imul(checksum, 0x85EBCA6B) >>> 0;
  checksum = (checksum ^ (checksum >>> 13)) >>> 0;
  checksum = Math.imul(checksum, 0xC2B2AE35) >>> 0;
  checksum = (checksum ^ (checksum >>> 16)) >>> 0;
  return checksum;
}

/**
 * Calculates a Murmur3 hash of the given data.
 * @param data Data to hash (length must be a multiple of 4).
 * @param seed Initial seed (default 0).
 * @returns 32-bit hash value.
 */
export function murmur3(data: Uint8Array, seed: number = 0): number {
  if (data.length % 4 !== 0) {
    throw new Error('Data length must be a multiple of 4 bytes');
  }

  let checksum = seed >>> 0;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);

  for (let i = 0; i < data.length; i += 4) {
    const value = view.getUint32(i, true); // little-endian
    checksum = advance(checksum, value);
  }

  return finalize(checksum, data.length);
}

/**
 * Attempts to determine the length of data that produces the expected hash.
 * @param data Data to hash.
 * @param expected Expected checksum.
 * @param seed Initial seed (default 0).
 * @returns Length of data (in bytes) that produces the expected hash, or -1 if not found.
 */
export function murmur3GetLength(
  data: Uint8Array,
  expected: number,
  seed: number = 0,
): number {
  let checksum = seed >>> 0;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);

  for (let i = 0; i < data.length; i += 4) {
    const value = view.getUint32(i, true);
    checksum = advance(checksum, value);
    const length = i + 4;
    const actual = finalize(checksum, length);
    if (actual === expected) {
      return length;
    }
  }

  return -1;
}
