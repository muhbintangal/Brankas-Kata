import { describe, expect, it } from 'vitest';
import autokeyVigenere from '../js/ciphers/autokey-vigenere.js';

describe('Auto-Key Vigenère', () => {
  it('passes the standard encryption vector and round-trips', () => {
    const { key } = autokeyVigenere.validateKey({ key: 'QUEENLY' });
    const encrypted = autokeyVigenere.encrypt('ATTACKATDAWN', key);

    expect(encrypted).toBe('QNXEPVYTWTWP');
    expect(autokeyVigenere.decrypt(encrypted, key)).toBe('ATTACKATDAWN');
  });

  it('shows the plaintext-derived key stream for later characters', () => {
    const { key } = autokeyVigenere.validateKey({ key: 'BC' });
    const steps = [...autokeyVigenere.steps('ABCD', key, 'encrypt')].join('\n');

    expect(steps).toContain('P[0]=A(0)');
    expect(steps).toContain('P[1]=B(1)');
  });
});
