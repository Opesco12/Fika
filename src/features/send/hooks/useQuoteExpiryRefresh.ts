import type { Quote, QuoteInput } from "@/lib/api";
import { useIsFocused } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRefreshQuoteMutation } from "../api";
import { hasQuoteChanged } from "../sendMath";

export type PendingRateChange = {
  previous: Quote;
  next: Quote;
};

type UseQuoteExpiryRefreshInput = {
  activeQuote: Quote | null;
  quoteInput: QuoteInput | null;
  isExpired: boolean;
  isOffline: boolean;
  /** Disabled while over-balance or when no valid quote should auto-refresh. */
  enabled?: boolean;
  onReplaceQuote: (quote: Quote) => void;
};

/**
 * Watches a quote's rate lock. When it expires, fetches a fresh quote automatically:
 * - If the rate or amounts changed, exposes `pendingChange` so the RateChangedSheet asks the user to accept.
 * - If nothing changed, replaces the quote seamlessly so the 30-second lock restarts.
 *
 * Only the focused screen refreshes: Send amount stays mounted under Review and shares the same draft quote,
 * so without this both would re-quote and both would present a Rate changed sheet.
 */
export const useQuoteExpiryRefresh = ({
  activeQuote,
  quoteInput,
  isExpired,
  isOffline,
  enabled = true,
  onReplaceQuote,
}: UseQuoteExpiryRefreshInput) => {
  const isFocused = useIsFocused();
  const refreshQuote = useRefreshQuoteMutation();
  // `useMutation` returns a new object on every render; only `mutateAsync` is stable, so effects depend on it alone.
  const { mutateAsync } = refreshQuote;
  const [pendingChange, setPendingChange] = useState<PendingRateChange | null>(
    null,
  );
  /** Id of the quote already re-quoted, so an expired lock triggers one request rather than one per render. */
  const refreshedQuoteIdRef = useRef<string | null>(null);
  /** Identifies the request in flight; a result is applied only if its token is still current. */
  const inFlightRef = useRef<object | null>(null);

  const runRefresh = useCallback(
    (previous: Quote, input: QuoteInput) => {
      const token = {};
      inFlightRef.current = token;
      refreshedQuoteIdRef.current = previous.id;
      mutateAsync(input)
        .then((fresh) => {
          if (inFlightRef.current !== token) return;
          inFlightRef.current = null;
          if (hasQuoteChanged(previous, fresh)) {
            setPendingChange({ previous, next: fresh });
          } else {
            onReplaceQuote(fresh);
          }
        })
        .catch(() => {
          if (inFlightRef.current !== token) return;
          inFlightRef.current = null;
          // Allow a retry from "Try again" or the next expiry.
          refreshedQuoteIdRef.current = null;
        });
    },
    [mutateAsync, onReplaceQuote],
  );

  const canRefresh = enabled && isFocused && !isOffline;

  useEffect(() => {
    if (!canRefresh || !activeQuote || !quoteInput || !isExpired) return;
    if (pendingChange !== null) return;
    if (refreshedQuoteIdRef.current === activeQuote.id) return;

    runRefresh(activeQuote, quoteInput);
    return () => {
      // The quote, its input or the conditions changed mid-request: drop the stale result and allow a new request.
      if (inFlightRef.current === null) return;
      inFlightRef.current = null;
      refreshedQuoteIdRef.current = null;
    };
  }, [activeQuote, canRefresh, isExpired, pendingChange, quoteInput, runRefresh]);

  const acceptChange = (quote: Quote) => {
    setPendingChange(null);
    refreshedQuoteIdRef.current = null;
    onReplaceQuote(quote);
  };

  const dismissChange = () => {
    setPendingChange(null);
  };

  const retryRefresh = () => {
    if (!activeQuote || !quoteInput || isOffline) return;
    runRefresh(activeQuote, quoteInput);
  };

  return {
    pendingChange,
    isRefreshing: refreshQuote.isPending,
    refreshError: refreshQuote.error,
    acceptChange,
    dismissChange,
    retryRefresh,
  };
};
