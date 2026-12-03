import { describe, expect, it } from 'vitest';
import { isTextBytes, normalizeAZ } from '../js/text-utils.js';

describe('normalizeAZ', () => {
  it('converts text to uppercase A-Z and removes other characters', () => {
    expect(normalizeAZ('AtTack at Dawn! 123')).toBe('ATTACKATDAWN');
  });

  it('returns an empty string when the input contains no A-Z letters', () => {
    expect(normalizeAZ('123 !?')).toBe('');
  });

  it('recognizes valid UTF-8 bytes that contain no NUL', () => {
    expect(isTextBytes(new TextEncoder().encode('Teks valid 🌏'))).toBe(true);
    expect(isTextBytes(Uint8Array.from([65, 0, 66]))).toBe(false);
    expect(isTextBytes(Uint8Array.from([0xff]))).toBe(false);
  });
});
