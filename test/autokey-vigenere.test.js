import { describe, expect, it } from 'vitest';
import autokeyVigenere from '../js/ciphers/autokey-vigenere.js';

describe('Auto-Key Vigenère', () => {
  it('passes the standard encryption vector and round-trips', () => {
    const { key } = autokeyVigenere.validateKey({ key: 'QUEENLY' });
    const encrypted = autokeyVigenere.encrypt('ATTACKATDAWN', key);

    expect(encrypted).toBe('QNXEPVYTWTWP');
    expect(autokeyVigenere.decrypt(encrypted, key)).toBe('ATTACKATDAWN');
  });
});
