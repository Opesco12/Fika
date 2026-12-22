import {
  api,
  isQuoteExpiredError,
  isTimeoutError,
  queryKeys,
  type CreateTransferInput,
  type Transfer,
} from "@/lib/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef } from "react";

export type CreateTransferOutcome =
  | { status: "succeeded"; transfer: Transfer }
  | { status: "quote_expired"; message: string }
  | { status: "timeout_unresolved"; message: string }
  | { status: "failed"; message: string };

const errorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message.trim().length > 0
    ? error.message
    : fallback;

export const useCreateTransfer = () => {
  const queryClient = useQueryClient();
  const inFlightRef = useRef<Promise<CreateTransferOutcome> | null>(null);

  const commitSuccess = useCallback(
    (transfer: Transfer): CreateTransferOutcome => {
      queryClient.setQueryData(queryKeys.transfer(transfer.id), transfer);
      void queryClient.invalidateQueries({ queryKey: queryKeys.wallets });
      void queryClient.invalidateQueries({ queryKey: ["transfers"] });
      return { status: "succeeded", transfer };
    },
    [queryClient],
  );

  const mutation = useMutation<CreateTransferOutcome, never, CreateTransferInput>({
    mutationFn: async (input) => {
      if (input.quote.expiresAt <= Date.now()) {
        return {
          status: "quote_expired",
          message: "Your rate lock expired. Review the updated rate to continue.",
        };
      }

      try {
        const transfer = await api.createTransfer(input);
        return commitSuccess(transfer);
      } catch (error) {
        if (isTimeoutError(error)) {
          try {
            const existing = await api.getTransferByIdempotencyKey(
              input.idempotencyKey,
            );
            if (existing) return commitSuccess(existing);
          } catch {
            // Fall through to the unresolved timeout state below.
          }
          return {
            status: "timeout_unresolved",
            message:
              "We couldn’t confirm if your transfer went through. Check its status — you won’t be charged twice.",
          };
        }

        if (isQuoteExpiredError(error)) {
          return {
            status: "quote_expired",
            message:
              "Your rate lock expired. Review the updated rate to continue.",
          };
        }

        return {
          status: "failed",
          message: errorMessage(
            error,
            "We couldn’t send your transfer. Try again.",
          ),
        };
      }
    },
  });

  const statusCheckMutation = useMutation<
    CreateTransferOutcome,
    never,
    string
  >({
    mutationFn: async (idempotencyKey) => {
      try {
        const existing = await api.getTransferByIdempotencyKey(idempotencyKey);
        if (existing) return commitSuccess(existing);
        return {
          status: "failed",
          message:
            "No transfer was sent yet. You can safely try again with your PIN.",
        };
      } catch (error) {
        return {
          status: "timeout_unresolved",
          message: errorMessage(
            error,
            "We still couldn’t check your transfer status. Try again.",
          ),
        };
      }
    },
  });

  const sendTransfer = useCallback(
    (input: CreateTransferInput): Promise<CreateTransferOutcome> => {
      if (inFlightRef.current) return inFlightRef.current;

      const task = mutation.mutateAsync(input).finally(() => {
        inFlightRef.current = null;
      });
      inFlightRef.current = task;
      return task;
    },
    [mutation],
  );

  const checkTransferStatus = useCallback(
    (idempotencyKey: string): Promise<CreateTransferOutcome> => {
      if (inFlightRef.current) return inFlightRef.current;

      const task = statusCheckMutation
        .mutateAsync(idempotencyKey)
        .finally(() => {
          inFlightRef.current = null;
        });
      inFlightRef.current = task;
      return task;
    },
    [statusCheckMutation],
  );

  return {
    sendTransfer,
    checkTransferStatus,
    isPending: mutation.isPending || statusCheckMutation.isPending,
    reset: () => {
      mutation.reset();
      statusCheckMutation.reset();
    },
  };
};
