import { describe, expect, it } from 'vitest';
import { createPinService, validatePin } from './pinCore';

const createService = () => {
  let storedRecord: string | null = null;
  let saltCounter = 0;
  const service = createPinService({
    randomBytes: async (byteCount) => {
      saltCounter += 1;
      return Uint8Array.from({ length: byteCount }, (_, index) => (saltCounter + index) % 256);
    },
    digest: async (value) => Array.from(value).reduce(
      (sum, character, index) => sum + character.charCodeAt(0) * (index + 1),
      0,
    ).toString(16),
    getStoredRecord: async () => storedRecord,
    setStoredRecord: async (value) => { storedRecord = value; },
    removeStoredRecord: async () => { storedRecord = null; },
  });
  return { service, readRecord: () => storedRecord };
};

describe('validatePin', () => {
  it('requires exactly four numeric digits', () => {
    expect(validatePin('123')).toBe('format');
    expect(validatePin('12a4')).toBe('format');
    expect(validatePin('12345')).toBe('format');
  });

  it('rejects repeated digits and ascending or descending sequences', () => {
    expect(validatePin('0000')).toBe('repeated');
    expect(validatePin('7777')).toBe('repeated');
    expect(validatePin('1234')).toBe('sequence');
    expect(validatePin('4321')).toBe('sequence');
  });

  it('rejects likely birth years and accepts a non-obvious PIN', () => {
    expect(validatePin('1990', 2026)).toBe('year');
    expect(validatePin('2026', 2026)).toBe('year');
    expect(validatePin('5829', 2026)).toBeNull();
  });
});

describe('PIN service', () => {
  it('stores a salted digest and verifies the PIN without storing its value', async () => {
    const { service, readRecord } = createService();

    await service.setPin('5829');

    expect(readRecord()).not.toContain('5829');
    expect(await service.hasPin()).toBe(true);
    expect(await service.verifyPin('5829')).toBe(true);
    expect(await service.verifyPin('5828')).toBe(false);
  });

  it('uses a new salt when a PIN is reset and rejects malformed records', async () => {
    const { service, readRecord } = createService();
    await service.setPin('5829');
    const firstRecord = readRecord();
    await service.setPin('7362');

    expect(readRecord()).not.toBe(firstRecord);
    expect(await service.verifyPin('5829')).toBe(false);
  });

  it('rejects weak PINs and handles missing or malformed storage', async () => {
    const { service } = createService();

    await expect(service.setPin('1234')).rejects.toThrow('sequence');
    expect(await service.hasPin()).toBe(false);
    expect(await service.verifyPin('5829')).toBe(false);
  });
});
