import {
  api,
  queryKeys,
  type AccountLookupInput,
  type Recipient,
} from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useRecipientsQuery = () =>
  useQuery({
    queryKey: queryKeys.recipients,
    queryFn: api.getRecipients,
  });

export const useAccountLookupQuery = (
  input: AccountLookupInput,
  { enabled = true }: { enabled?: boolean } = {},
) => {
  const trimmed = input.accountNumber.trim();
  return useQuery({
    queryKey: queryKeys.accountLookup(
      input.country,
      input.payoutMethod,
      trimmed,
    ),
    queryFn: () => api.lookupAccount({ ...input, accountNumber: trimmed }),
    enabled: enabled && trimmed.length > 0,
    retry: false,
    staleTime: 30000,
  });
};

export const useCreateRecipientMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createRecipient,
    onSuccess: (created) => {
      queryClient.setQueryData<Recipient[]>(
        queryKeys.recipients,
        (existing) => {
          if (!existing) return [created];
          return [
            created,
            ...existing.filter((item) => item.id !== created.id),
          ];
        },
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.recipients });
    },
  });
};
