import { useMutation, useQueryClient } from '@tanstack/react-query';

import { repositories } from '@/lib/repositories';

export function useResetDemo() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: repositories.demo.reset,
    onSuccess: () => client.invalidateQueries(),
  });
}
