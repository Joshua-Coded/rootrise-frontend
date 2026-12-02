"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@chakra-ui/react";

// Runs an API action, toasts the outcome and refreshes every query
export function useAction() {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ run }: { label: string; run: () => Promise<unknown> }) => run(),
    onSuccess: (_data, { label }) => {
      toast({ status: 'success', title: label });
      queryClient.invalidateQueries();
    },
    onError: (e: Error, { label }) => toast({ status: 'error', title: `${label} failed`, description: e.message, isClosable: true }),
  });
}
