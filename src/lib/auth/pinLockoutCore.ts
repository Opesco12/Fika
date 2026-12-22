export const maxPinAttempts = 5;
export const pinLockoutDurationMs = 30 * 60 * 1000;

export type PinAttemptRecord = {
  failedAttempts: number;
  lockedUntil: number | null;
};

export type PinLockoutStatus = {
  failedAttempts: number;
  remainingAttempts: number;
  isLockedOut: boolean;
  lockedUntil: number | null;
  remainingLockoutMs: number;
};

export type PinVerificationResult =
  | { status: "verified" }
  | { status: "wrong"; remainingAttempts: number; failedAttempts: number }
  | { status: "locked"; lockedUntil: number; remainingLockoutMs: number };

export type PinAttemptLimiterDependencies = {
  getRecord: () => PinAttemptRecord | null;
  setRecord: (record: PinAttemptRecord) => void;
  clearRecord: () => void;
  now?: () => number;
};

const isValidRecord = (value: unknown): value is PinAttemptRecord => {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<PinAttemptRecord>;
  const hasValidAttempts =
    typeof candidate.failedAttempts === "number" &&
    Number.isInteger(candidate.failedAttempts) &&
    candidate.failedAttempts >= 0;
  const hasValidLockedUntil =
    candidate.lockedUntil === null ||
    (typeof candidate.lockedUntil === "number" &&
      Number.isFinite(candidate.lockedUntil));
  return hasValidAttempts && hasValidLockedUntil;
};

export const createPinAttemptLimiter = ({
  getRecord,
  setRecord,
  clearRecord,
  now = Date.now,
}: PinAttemptLimiterDependencies) => {
  const getStatus = (at: number = now()): PinLockoutStatus => {
    const raw = getRecord();
    if (!isValidRecord(raw)) {
      return {
        failedAttempts: 0,
        remainingAttempts: maxPinAttempts,
        isLockedOut: false,
        lockedUntil: null,
        remainingLockoutMs: 0,
      };
    }

    if (raw.lockedUntil !== null) {
      if (raw.lockedUntil > at) {
        return {
          failedAttempts: maxPinAttempts,
          remainingAttempts: 0,
          isLockedOut: true,
          lockedUntil: raw.lockedUntil,
          remainingLockoutMs: raw.lockedUntil - at,
        };
      }
      clearRecord();
      return {
        failedAttempts: 0,
        remainingAttempts: maxPinAttempts,
        isLockedOut: false,
        lockedUntil: null,
        remainingLockoutMs: 0,
      };
    }

    const failedAttempts = Math.min(raw.failedAttempts, maxPinAttempts);
    return {
      failedAttempts,
      remainingAttempts: Math.max(0, maxPinAttempts - failedAttempts),
      isLockedOut: false,
      lockedUntil: null,
      remainingLockoutMs: 0,
    };
  };

  const recordFailure = (at: number = now()): PinLockoutStatus => {
    const current = getStatus(at);
    if (current.isLockedOut) return current;

    const failedAttempts = current.failedAttempts + 1;
    if (failedAttempts >= maxPinAttempts) {
      const lockedUntil = at + pinLockoutDurationMs;
      setRecord({ failedAttempts: maxPinAttempts, lockedUntil });
      return {
        failedAttempts: maxPinAttempts,
        remainingAttempts: 0,
        isLockedOut: true,
        lockedUntil,
        remainingLockoutMs: pinLockoutDurationMs,
      };
    }

    setRecord({ failedAttempts, lockedUntil: null });
    return {
      failedAttempts,
      remainingAttempts: maxPinAttempts - failedAttempts,
      isLockedOut: false,
      lockedUntil: null,
      remainingLockoutMs: 0,
    };
  };

  const reset = (): void => {
    clearRecord();
  };

  const verifyWithLimit = async (
    pin: string,
    verify: (candidate: string) => Promise<boolean>,
    at: number = now(),
  ): Promise<PinVerificationResult> => {
    const current = getStatus(at);
    if (current.isLockedOut && current.lockedUntil !== null) {
      return {
        status: "locked",
        lockedUntil: current.lockedUntil,
        remainingLockoutMs: current.remainingLockoutMs,
      };
    }

    const isValid = await verify(pin);
    if (isValid) {
      reset();
      return { status: "verified" };
    }

    const next = recordFailure(at);
    if (next.isLockedOut && next.lockedUntil !== null) {
      return {
        status: "locked",
        lockedUntil: next.lockedUntil,
        remainingLockoutMs: next.remainingLockoutMs,
      };
    }

    return {
      status: "wrong",
      remainingAttempts: next.remainingAttempts,
      failedAttempts: next.failedAttempts,
    };
  };

  return { getStatus, recordFailure, reset, verifyWithLimit };
};

export const formatLockoutRemaining = (remainingMs: number): string => {
  const minutes = Math.max(1, Math.ceil(remainingMs / 60000));
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
};

export const formatPinAttemptError = (
  result: Exclude<PinVerificationResult, { status: "verified" }>,
): string => {
  if (result.status === "locked") {
    return `Fika is locked for ${formatLockoutRemaining(result.remainingLockoutMs)} after too many wrong PIN tries.`;
  }
  const tries = result.remainingAttempts === 1 ? "try" : "tries";
  return `That PIN isn’t right. ${result.remainingAttempts} ${tries} left before Fika locks for 30 minutes.`;
};
