import type { Member, Role, Trip, TripInput, TripStatus } from '../domain/types';

export type NewTrip = TripInput & { guests: string[] };

export type Invite = { trip: Trip; members: Member[] };

export type TripRepository = {
  list(userId: string): Promise<Trip[]>;
  get(id: string): Promise<Trip>;
  findByCode(code: string): Promise<Invite | null>;
  create(userId: string, input: NewTrip): Promise<Trip>;
  update(id: string, changes: Partial<TripInput>): Promise<Trip>;
  setStatus(id: string, status: TripStatus): Promise<Trip>;
  remove(id: string): Promise<void>;
  newInviteCode(id: string): Promise<Trip>;
  members(tripId: string): Promise<Member[]>;
  join(code: string, userId: string): Promise<Trip>;
  addGuest(tripId: string, name: string): Promise<Member>;
  setRole(tripId: string, memberId: string, role: Role): Promise<void>;
  removeMember(tripId: string, memberId: string): Promise<void>;
};
