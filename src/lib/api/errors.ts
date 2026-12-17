export type ApiErrorCode =
  | "TIMEOUT"
  | "QUOTE_EXPIRED"
  | "INSUFFICIENT_BALANCE"
  | "NOT_FOUND"
  | "UNKNOWN";

export type ApiError = Error & {
  code: ApiErrorCode;
};

export const createApiError = (
  code: ApiErrorCode,
  message: string,
): ApiError => Object.assign(new Error(message), { code });

export const getApiErrorCode = (error: unknown): ApiErrorCode => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    const code = (error as { code: string }).code;
    if (
      code === "TIMEOUT" ||
      code === "QUOTE_EXPIRED" ||
      code === "INSUFFICIENT_BALANCE" ||
      code === "NOT_FOUND"
    ) {
      return code;
    }
  }
  if (error instanceof Error) {
    const lower = error.message.toLowerCase();
    if (lower.includes("timed out")) return "TIMEOUT";
    if (lower.includes("expired")) return "QUOTE_EXPIRED";
  }
  return "UNKNOWN";
};

export const isTimeoutError = (error: unknown): boolean =>
  getApiErrorCode(error) === "TIMEOUT";

export const isQuoteExpiredError = (error: unknown): boolean =>
  getApiErrorCode(error) === "QUOTE_EXPIRED";
