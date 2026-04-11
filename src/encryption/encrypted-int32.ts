/**
 * Represents an encrypted 32-bit integer with associated encryption parameters.
 * Ported from NHSE.Core
 */

const ENCRYPTION_CONSTANT = 0x80E32B11;
const SHIFT_BASE = 3;

function rotateRight(value: number, shift: number): number {
  shift &= 31;
  return ((value >>> shift) | (value << (32 - shift))) >>> 0;
}

function rotateLeft(value: number, shift: number): number {
  shift &= 31;
  return ((value << shift) | (value >>> (32 - shift))) >>> 0;
}

export interface EncryptedInt32 {
  originalEncrypted: number;
  adjust: number;
  shift: number;
  checksum: number;
  value: number;
}

/** Calculates a checksum for a given encrypted value. */
export function calculateChecksum(value: number): number {
  value = value >>> 0;
  const byteSum = value + (value >>> 16) + (value >>> 24) + (value >>> 8);
  return (byteSum - 0x2D) & 0xFF;
}

export function decryptInt32(encrypted: number, shift: number, adjust: number): number {
  const rotated = rotateRight(encrypted, shift + SHIFT_BASE);
  return (rotated + ENCRYPTION_CONSTANT - adjust) >>> 0;
}

export function encryptInt32(value: number, shift: number, adjust: number): number {
  const adjusted = (value + adjust - ENCRYPTION_CONSTANT) >>> 0;
  return rotateLeft(adjusted, shift + SHIFT_BASE);
}

export function readEncryptedInt32(data: DataView, offset: number): EncryptedInt32 {
  const originalEncrypted = data.getUint32(offset, true);
  const adjust = data.getUint16(offset + 4, true);
  const shift = data.getUint8(offset + 6);
  const checksum = data.getUint8(offset + 7);
  const value = decryptInt32(originalEncrypted, shift, adjust);
  return { originalEncrypted, adjust, shift, checksum, value };
}

export function readEncryptedInt32Verify(data: DataView, offset: number): EncryptedInt32 {
  const result = readEncryptedInt32(data, offset);
  if (result.checksum !== calculateChecksum(result.originalEncrypted)) {
    throw new Error(
      `Failed to verify EncryptedInt32 at offset 0x${offset.toString(16).toUpperCase().padStart(8, '0')}`,
    );
  }
  return result;
}

export function writeEncryptedInt32(
  data: DataView,
  offset: number,
  ei: EncryptedInt32,
): void {
  const encrypted = encryptInt32(ei.value, ei.shift, ei.adjust);
  data.setUint32(offset, encrypted, true);
  data.setUint16(offset + 4, ei.adjust, true);
  data.setUint8(offset + 6, ei.shift);
  data.setUint8(offset + 7, calculateChecksum(encrypted));
}
