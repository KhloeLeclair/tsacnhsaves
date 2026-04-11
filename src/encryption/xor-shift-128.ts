/**
 * Xorshift128 RNG Implementation (xor128)
 * Ported from NHSE.Core
 * @see https://en.wikipedia.org/wiki/Xorshift#Example_implementation
 */
export class XorShift128 {
  private a: number;
  private b: number;
  private c: number;
  private d: number;

  private static readonly MERSENNE = 0x6C078965;

  constructor(seed: number) {
    seed = seed >>> 0;
    // Unrolled Mersenne Twister initialization loop
    this.a = (Math.imul(XorShift128.MERSENNE, (seed ^ (seed >>> 30))) + 1) >>> 0;
    this.b = (Math.imul(XorShift128.MERSENNE, (this.a ^ (this.a >>> 30))) + 2) >>> 0;
    this.c = (Math.imul(XorShift128.MERSENNE, (this.b ^ (this.b >>> 30))) + 3) >>> 0;
    this.d = (Math.imul(XorShift128.MERSENNE, (this.c ^ (this.c >>> 30))) + 4) >>> 0;
  }

  /** Returns the next random uint32. */
  next(): number {
    let t = this.a;
    this.a = this.b;
    this.b = this.c;
    this.c = this.d;
    t ^= (t << 11);
    t ^= (t >>> 8);
    this.d = (t ^ this.d ^ (this.d >>> 19)) >>> 0;
    return this.d;
  }

  /** Returns the next random uint64 as a BigInt. */
  next64(): bigint {
    const hi = BigInt(this.next()) << 32n;
    const lo = BigInt(this.next());
    return hi | lo;
  }
}
