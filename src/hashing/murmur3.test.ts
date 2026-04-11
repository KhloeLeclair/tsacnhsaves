import { describe, it, expect } from 'vitest';
import { murmur3, murmur3GetLength } from './murmur3.js';

describe('murmur3', () => {
  it('should hash empty data with seed 0', () => {
    const data = new Uint8Array(0);
    // Murmur3 of empty data with seed 0: finalize(0, 0)
    // 0 ^ 0 = 0, 0 ^ 0 = 0, 0 * 0x85EBCA6B = 0, 0 ^ 0 = 0, 0 * 0xC2B2AE35 = 0, 0 ^ 0 = 0
    expect(murmur3(data, 0)).toBe(0);
  });

  it('should hash 4 bytes correctly', () => {
    const data = new Uint8Array([0x01, 0x02, 0x03, 0x04]);
    const hash = murmur3(data);
    // Should produce a deterministic non-zero hash
    expect(hash).toBeTypeOf('number');
    expect(hash).toBe(murmur3(data)); // Same input = same output
  });

  it('should produce different hashes for different data', () => {
    const data1 = new Uint8Array([0x01, 0x02, 0x03, 0x04]);
    const data2 = new Uint8Array([0x05, 0x06, 0x07, 0x08]);
    expect(murmur3(data1)).not.toBe(murmur3(data2));
  });

  it('should produce different hashes for different seeds', () => {
    const data = new Uint8Array([0x01, 0x02, 0x03, 0x04]);
    expect(murmur3(data, 0)).not.toBe(murmur3(data, 1));
  });

  it('should throw on non-aligned data', () => {
    const data = new Uint8Array([0x01, 0x02, 0x03]);
    expect(() => murmur3(data)).toThrow('multiple of 4');
  });

  it('should handle larger data', () => {
    const data = new Uint8Array(64);
    for (let i = 0; i < data.length; i++) data[i] = i;
    const hash = murmur3(data);
    expect(hash).toBeTypeOf('number');
    expect(hash >>> 0).toBe(hash); // Should be unsigned
  });
});

describe('murmur3GetLength', () => {
  it('should find the length that produces a known hash', () => {
    const data = new Uint8Array(32);
    for (let i = 0; i < data.length; i++) data[i] = i;

    // Hash the first 16 bytes
    const expected = murmur3(data.subarray(0, 16));
    const foundLength = murmur3GetLength(data, expected);
    expect(foundLength).toBe(16);
  });

  it('should return -1 when hash not found', () => {
    const data = new Uint8Array(16);
    const result = murmur3GetLength(data, 0xDEADBEEF);
    expect(result).toBe(-1);
  });
});
