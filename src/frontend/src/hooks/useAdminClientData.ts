import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { ClientSummary, ClientDetailedView } from '../backend';
import type { Principal } from '@icp-sdk/core/principal';

export function useGetAllClientOverviews() {
  const { actor, isFetching } = useActor();

  return useQuery<ClientSummary[]>({
    queryKey: ['adminClientOverviews'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getAllClientOverviews();
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to view client data.');
        }
        throw error;
      }
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetClientDetailedView(clientId: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<ClientDetailedView | null>({
    queryKey: ['adminClientDetail', clientId?.toString()],
    queryFn: async () => {
      if (!actor || !clientId) return null;
      try {
        return await actor.getClientDetailedView(clientId);
      } catch (error: any) {
        if (error.message?.includes('Unauthorized')) {
          throw new Error('You do not have permission to view this client data.');
        }
        throw error;
      }
    },
    enabled: !!actor && !isFetching && !!clientId,
  });
}
