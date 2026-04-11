import { describe, it, expect } from 'vitest';
import {
  calculateChecksum,
  decryptInt32,
  encryptInt32,
  readEncryptedInt32,
  writeEncryptedInt32,
} from './encrypted-int32.js';

describe('EncryptedInt32', () => {
  it('encrypt and decrypt should be inverse operations', () => {
    const original = 0x12345678;
    const shift = 5;
    const adjust = 1000;

    const encrypted = encryptInt32(original, shift, adjust);
    const decrypted = decryptInt32(encrypted, shift, adjust);
    expect(decrypted).toBe(original);
  });

  it('should work with zero values', () => {
    const encrypted = encryptInt32(0, 0, 0);
    const decrypted = decryptInt32(encrypted, 0, 0);
    expect(decrypted).toBe(0);
  });

  it('should work with max values', () => {
    const original = 0xFFFFFFFF;
    const shift = 31;
    const adjust = 0xFFFF;

    const encrypted = encryptInt32(original, shift, adjust);
    const decrypted = decryptInt32(encrypted, shift, adjust);
    expect(decrypted).toBe(original);
  });

  it('calculateChecksum should be deterministic', () => {
    expect(calculateChecksum(0x12345678)).toBe(calculateChecksum(0x12345678));
  });

  it('should round-trip through read/write', () => {
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);

    const original = {
      originalEncrypted: 0,
      adjust: 500,
      shift: 7,
      checksum: 0,
      value: 0xABCD1234,
    };

    writeEncryptedInt32(view, 0, original);
    const read = readEncryptedInt32(view, 0);

    expect(read.value).toBe(original.value);
    expect(read.adjust).toBe(original.adjust);
    expect(read.shift).toBe(original.shift);
  });
});
