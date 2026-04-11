/**
 * AES Counter (CTR) mode encryption/decryption using Web Crypto API.
 * AES-CTR is symmetric: encryption and decryption are the same operation.
 *
 * Ported from NHSE.Core
 */

/** Copy a Uint8Array into a fresh ArrayBuffer (avoids SharedArrayBuffer issues). */
function toArrayBuffer(src: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(src.byteLength);
  new Uint8Array(buf).set(src);
  return buf;
}

/**
 * Encrypts or decrypts data using AES-CTR mode.
 * @param data Data to transform.
 * @param key 16-byte AES key.
 * @param counter 16-byte initial counter value.
 * @returns Transformed data.
 */
export async function aesCtrCrypt(
  data: Uint8Array,
  key: Uint8Array,
  counter: Uint8Array,
): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(key),
    { name: 'AES-CTR' },
    false,
    ['encrypt'],
  );

  const result = await crypto.subtle.encrypt(
    {
      name: 'AES-CTR',
      counter: toArrayBuffer(counter),
      length: 128,
    },
    cryptoKey,
    toArrayBuffer(data),
  );

  return new Uint8Array(result);
}
