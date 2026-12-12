export type PinValidationError = 'format' | 'repeated' | 'sequence' | 'year';

export type PinServiceDependencies = {
  randomBytes: (byteCount: number) => Promise<Uint8Array>;
  digest: (value: string) => Promise<string>;
  getStoredRecord: () => Promise<string | null>;
  setStoredRecord: (value: string) => Promise<void>;
  removeStoredRecord: () => Promise<void>;
};

type PinRecord = {
  version: 1;
  salt: string;
  digest: string;
};

const isPinRecord = (value: unknown): value is PinRecord => {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Partial<PinRecord>;
  return record.version === 1 && typeof record.salt === 'string' && typeof record.digest === 'string';
};

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

const constantTimeEqual = (left: string, right: string): boolean => {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
};

export const validatePin = (pin: string, currentYear = new Date().getFullYear()): PinValidationError | null => {
  if (!/^\d{4}$/.test(pin)) return 'format';
  if (/^(\d)\1{3}$/.test(pin)) return 'repeated';

  const digits = [...pin].map(Number);
  const differences = digits.slice(1).map((digit, index) => digit - digits[index]);
  if (differences.every((difference) => difference === 1) || differences.every((difference) => difference === -1)) {
    return 'sequence';
  }

  const numericPin = Number(pin);
  if (numericPin >= 1940 && numericPin <= currentYear) return 'year';
  return null;
};

const parseRecord = (serialized: string | null): PinRecord | null => {
  if (serialized === null) return null;
  try {
    const value: unknown = JSON.parse(serialized);
    return isPinRecord(value) ? value : null;
  } catch {
    return null;
  }
};

export const createPinService = ({
  randomBytes,
  digest,
  getStoredRecord,
  setStoredRecord,
  removeStoredRecord,
}: PinServiceDependencies) => ({
  setPin: async (pin: string): Promise<void> => {
    const validationError = validatePin(pin);
    if (validationError) throw new Error(`PIN is not allowed: ${validationError}`);

    const salt = toHex(await randomBytes(16));
    const pinDigest = await digest(`${salt}:${pin}`);
    const record: PinRecord = { version: 1, salt, digest: pinDigest };
    await setStoredRecord(JSON.stringify(record));
  },
  verifyPin: async (pin: string): Promise<boolean> => {
    if (!/^\d{4}$/.test(pin)) return false;
    const serialized = await getStoredRecord();
    const record = parseRecord(serialized);
    if (!record) return false;

    const candidateDigest = await digest(`${record.salt}:${pin}`);
    return constantTimeEqual(candidateDigest, record.digest);
  },
  hasPin: async (): Promise<boolean> => {
    const record = parseRecord(await getStoredRecord());
    return record !== null;
  },
  clearPin: async (): Promise<void> => {
    await removeStoredRecord();
  },
});
