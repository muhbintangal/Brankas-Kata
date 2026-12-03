import { describe, expect, it } from 'vitest';
import extendedVigenere from '../js/ciphers/extended-vigenere.js';
import {
  bytesToHex,
  bytesToText,
  hexToBytes,
  textToBytes,
} from '../js/text-utils.js';

describe('Extended Vigenère', () => {
  it('round-trips UTF-8 text and every byte value', () => {
    const { key } = extendedVigenere.validateKey({ key: 'kunci 🔐' });
    const unicode = textToBytes('Kriptografi 🌏');
    expect(bytesToText(extendedVigenere.decrypt(
      extendedVigenere.encrypt(unicode, key),
      key,
    ))).toBe('Kriptografi 🌏');

    const allBytes = Uint8Array.from({ length: 256 }, (_, value) => value);
    expect(extendedVigenere.decrypt(extendedVigenere.encrypt(allBytes, key), key))
      .toEqual(allBytes);
  });

  it('converts bytes to hexadecimal and back', () => {
    const bytes = Uint8Array.from([0, 15, 16, 255]);
    expect(bytesToHex(bytes)).toBe('000f10ff');
    expect(hexToBytes('000F10ff')).toEqual(bytes);
    expect(() => hexToBytes('0g')).toThrow('Format heksadesimal tidak valid');
    expect(() => hexToBytes('abc')).toThrow('Format heksadesimal tidak valid');
  });
});
