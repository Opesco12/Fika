import { useEffect, useRef, useState } from 'react';
import type { Quote, QuoteInput } from '@/lib/api';
import { useRefreshQuoteMutation } from '../api';
import { hasQuoteChanged } from '../sendMath';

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
 */
export const useQuoteExpiryRefresh = ({
  activeQuote,
  quoteInput,
  isExpired,
  isOffline,
  enabled = true,
  onReplaceQuote,
}: UseQuoteExpiryRefreshInput) => {
  const refreshQuote = useRefreshQuoteMutation();
  const [pendingChange, setPendingChange] = useState<PendingRateChange | null>(null);
  const refreshedQuoteIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled || !activeQuote || !quoteInput || !isExpired || isOffline) return;
    if (pendingChange !== null) return;
    if (refreshedQuoteIdRef.current === activeQuote.id) return;

    refreshedQuoteIdRef.current = activeQuote.id;
    let cancelled = false;
    const previous = activeQuote;

    void refreshQuote
      .mutateAsync(quoteInput)
      .then((fresh) => {
        if (cancelled) return;
        if (hasQuoteChanged(previous, fresh)) {
          setPendingChange({ previous, next: fresh });
        } else {
          onReplaceQuote(fresh);
        }
      })
      .catch(() => {
        // Allow retry on next user action or reconnect.
        if (!cancelled) refreshedQuoteIdRef.current = null;
      });

    return () => {
      cancelled = true;
    };
  }, [activeQuote, enabled, isExpired, isOffline, onReplaceQuote, pendingChange, quoteInput, refreshQuote]);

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
    refreshedQuoteIdRef.current = activeQuote.id;
    const previous = activeQuote;
    void refreshQuote
      .mutateAsync(quoteInput)
      .then((fresh) => {
        if (hasQuoteChanged(previous, fresh)) {
          setPendingChange({ previous, next: fresh });
        } else {
          onReplaceQuote(fresh);
        }
      })
      .catch(() => {
        refreshedQuoteIdRef.current = null;
      });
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
