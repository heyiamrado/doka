import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/features/auth';
import { tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { codeLength } from '../domain/invite-code';
import { usePreview } from '@/lib/preview';

import type { NewTrip } from '../data/trip-repository';
import type { Role, TripInput, TripStatus } from '../domain/types';

const { trips } = repositories;

const useUserId = () => useSession().data?.userId ?? '';

export function useTrips() {
  const userId = useUserId();
  return useQuery({ queryKey: tripKeys.list(), queryFn: () => trips.list(userId), enabled: userId !== '' });
}

export function useTrip(id: string) {
  return useQuery({ queryKey: tripKeys.detail(id), queryFn: () => trips.get(id) });
}

export function useMembers(tripId: string) {
  return useQuery({ queryKey: tripKeys.members(tripId), queryFn: () => trips.members(tripId) });
}

export function useTripByCode(code: string) {
  const wanted = code.trim().toUpperCase();
  return useQuery({
    queryKey: tripKeys.code(wanted),
    queryFn: () => trips.findByCode(wanted),
    enabled: wanted.length === codeLength,
  });
}

export function useCanEdit(tripId: string) {
  const userId = useUserId();
  const members = useMembers(tripId).data ?? [];
  const isViewer = usePreview((state) => state.isViewer);
  const role = members.find((member) => member.userId === userId)?.role;
  return !isViewer && (role === 'owner' || role === 'editor');
}

export function useMyMember(tripId: string) {
  const userId = useUserId();
  return useMembers(tripId).data?.find((member) => member.userId === userId);
}

export function useIsOwner(tripId: string) {
  const userId = useUserId();
  const members = useMembers(tripId).data ?? [];
  const isViewer = usePreview((state) => state.isViewer);
  return !isViewer && members.some((member) => member.userId === userId && member.role === 'owner');
}

function useRefresh() {
  const client = useQueryClient();
  return (tripId?: string) =>
    Promise.all([
      client.invalidateQueries({ queryKey: tripKeys.list() }),
      tripId ? client.invalidateQueries({ queryKey: tripKeys.detail(tripId) }) : null,
    ]);
}

export function useCreateTrip() {
  const userId = useUserId();
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: NewTrip) => trips.create(userId, input),
    onSuccess: () => refresh(),
  });
}

export function useUpdateTrip(id: string) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (changes: Partial<TripInput>) => trips.update(id, changes),
    onSuccess: () => refresh(id),
  });
}

export function useSetTripStatus(id: string) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (status: TripStatus) => trips.setStatus(id, status),
    onSuccess: () => refresh(id),
  });
}

export function useDeleteTrip() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => trips.remove(id),
    onSuccess: (_, id) => {
      client.removeQueries({ queryKey: tripKeys.detail(id) });
      return client.invalidateQueries({ queryKey: tripKeys.list() });
    },
  });
}

export function useNewInviteCode(id: string) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: () => trips.newInviteCode(id),
    onSuccess: () => refresh(id),
  });
}

export function useJoinTrip() {
  const userId = useUserId();
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (code: string) => trips.join(code, userId),
    onSuccess: (trip) => refresh(trip.id),
  });
}

export function useAddGuest(tripId: string) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (name: string) => trips.addGuest(tripId, name),
    onSuccess: () => refresh(tripId),
  });
}

export function useSetRole(tripId: string) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: Role }) =>
      trips.setRole(tripId, memberId, role),
    onSuccess: () => refresh(tripId),
  });
}

export function useRemoveMember(tripId: string) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (memberId: string) => trips.removeMember(tripId, memberId),
    onSuccess: () => refresh(tripId),
  });
}
