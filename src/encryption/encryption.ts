/**
 * Save file encryption/decryption for Animal Crossing: New Horizons.
 * Ported from NHSE.Core
 */

import { XorShift128 } from './xor-shift-128.js';
import { aesCtrCrypt } from './aes-ctr.js';

const BLOCK_SIZE = 16;

/**
 * Derives a 16-byte key or counter from the header's important data region.
 */
function getParam(data: DataView, index: number): Uint8Array {
  const seedIndex = data.getUint32(index * 4, true) & 0x7F;
  const seed = data.getUint32(seedIndex * 4, true);
  const rand = new XorShift128(seed);

  const prmsIndex = data.getUint32((index + 1) * 4, true) & 0x7F;
  const prms = data.getUint32(prmsIndex * 4, true) & 0x7F;

  const rndRollCount = (prms & 0xF) + 1;
  for (let i = 0; i < rndRollCount; i++) {
    rand.next64();
  }

  const result = new Uint8Array(BLOCK_SIZE);
  for (let i = 0; i < result.length; i++) {
    result[i] = (rand.next() >>> 24) & 0xFF;
  }
  return result;
}

export interface EncryptedSaveFile {
  data: Uint8Array;
  header: Uint8Array;
}

/**
 * Decrypts save data using the header data.
 * @param headerData Header data (at least 0x300 bytes).
 * @param encData Encrypted save data.
 * @returns Decrypted save data.
 */
export async function decrypt(
  headerData: Uint8Array,
  encData: Uint8Array,
): Promise<Uint8Array> {
  // Important data starts at offset 0x100, length 0x200 (128 uint32 values)
  const importantData = new DataView(
    headerData.buffer,
    headerData.byteOffset + 0x100,
    0x200,
  );

  const key = getParam(importantData, 0);
  const counter = getParam(importantData, 2);

  return aesCtrCrypt(encData, key, counter);
}

/**
 * Generates a header file for encryption from a seed.
 */
function generateHeaderFile(
  seed: number,
  versionData: Uint8Array,
): { headerData: Uint8Array; key: Uint8Array; ctr: Uint8Array } {
  // Generate 128 random uint32s for params
  const random = new XorShift128(seed);
  const encryptData = new Uint32Array(128);
  for (let i = 0; i < encryptData.length; i++) {
    encryptData[i] = random.next();
  }

  const headerData = new Uint8Array(0x300);
  // Copy version data (first 0x100 bytes)
  headerData.set(versionData.subarray(0, 0x100));
  // Copy random data to offset 0x100
  headerData.set(new Uint8Array(encryptData.buffer), 0x100);

  const importantView = new DataView(headerData.buffer, 0x100, 0x200);
  const key = getParam(importantView, 0);
  const ctr = getParam(importantView, 2);

  return { headerData, key, ctr };
}

/**
 * Encrypts save data with a given seed.
 * @param data Save data to encrypt.
 * @param seed Seed to encrypt with.
 * @param versionData Version data (header bytes).
 * @returns Encrypted save file (data + header).
 */
export async function encrypt(
  data: Uint8Array,
  seed: number,
  versionData: Uint8Array,
): Promise<EncryptedSaveFile> {
  const header = generateHeaderFile(seed, versionData);
  const encData = await aesCtrCrypt(data, header.key, header.ctr);
  return { data: encData, header: header.headerData };
}
