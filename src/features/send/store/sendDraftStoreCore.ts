import type { Quote, Recipient } from "@/lib/api";
import type { CurrencyCode } from "@/lib/money";
import { create } from "zustand";
import {
  defaultTransferReason,
  type SendAmountSide,
  type SendDraft,
  type TransferReason,
} from "../types";

export type SendDraftStoreState = {
  draft: SendDraft;
  /** Starts a fresh send flow with a new idempotency key, optionally pre-selecting a recipient. */
  startFlow: (recipient?: Recipient | null) => void;
  /** Clears the draft when the user cancels or finishes the flow, issuing a fresh idempotency key. */
  reset: () => void;
  setRecipient: (recipient: Recipient | null) => void;
  setFromCurrency: (currency: CurrencyCode) => void;
  setAmount: (
    side: SendAmountSide,
    amountInput: string,
    amountMinor: number | null,
  ) => void;
  setReason: (reason: TransferReason) => void;
  setQuote: (quote: Quote | null) => void;
};

const createEmptyDraft = (
  idempotencyKey: string,
  recipient: Recipient | null = null,
): SendDraft => ({
  recipient,
  fromCurrency: "NGN",
  amountInput: "",
  amountMinor: null,
  side: "send",
  reason: defaultTransferReason,
  quote: null,
  idempotencyKey,
});

export const createSendDraftStore = (createKey: () => string) =>
  create<SendDraftStoreState>((set) => ({
    draft: createEmptyDraft(createKey()),
    startFlow: (recipient = null) => {
      set({ draft: createEmptyDraft(createKey(), recipient) });
    },
    reset: () => {
      set({ draft: createEmptyDraft(createKey()) });
    },
    setRecipient: (recipient) => {
      set((state) => ({
        draft: {
          ...state.draft,
          recipient,
          quote: null,
        },
      }));
    },
    setFromCurrency: (fromCurrency) => {
      set((state) => {
        if (state.draft.fromCurrency === fromCurrency) return state;
        return {
          draft: {
            ...state.draft,
            fromCurrency,
            quote: null,
          },
        };
      });
    },
    setAmount: (side, amountInput, amountMinor) => {
      set((state) => {
        const unchanged =
          state.draft.side === side &&
          state.draft.amountInput === amountInput &&
          state.draft.amountMinor === amountMinor;
        if (unchanged) return state;
        const amountChanged =
          state.draft.side !== side || state.draft.amountMinor !== amountMinor;
        return {
          draft: {
            ...state.draft,
            side,
            amountInput,
            amountMinor,
            quote: amountChanged ? null : state.draft.quote,
          },
        };
      });
    },
    setReason: (reason) => {
      set((state) => ({
        draft: {
          ...state.draft,
          reason,
        },
      }));
    },
    setQuote: (quote) => {
      set((state) => ({
        draft: {
          ...state.draft,
          quote,
        },
      }));
    },
  }));
