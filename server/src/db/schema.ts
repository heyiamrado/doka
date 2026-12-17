import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  char,
  check,
  date,
  geometry,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const user = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  username: text('username').unique(),
  homeCurrency: char('home_currency', { length: 3 }).notNull().default('USD'),
  ...timestamps,
});

export const session = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    ...timestamps,
  },
  (table) => [index('sessions_user_id_idx').on(table.userId)],
);

export const account = pgTable(
  'accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    password: text('password'),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    ...timestamps,
  },
  (table) => [index('accounts_user_id_idx').on(table.userId)],
);

export const verification = pgTable(
  'verifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [index('verifications_identifier_idx').on(table.identifier)],
);

export const tripStatus = pgEnum('trip_status', ['planning', 'active', 'completed', 'archived']);

export const memberRole = pgEnum('member_role', ['owner', 'editor', 'viewer']);

export const inviteCode = pgTable('invite_codes', {
  code: text('code').primaryKey(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const trip = pgTable(
  'trips',
  {
    id: uuid('id').primaryKey(),
    name: text('name').notNull(),
    destination: text('destination').notNull(),
    startDate: date('start_date', { mode: 'string' }).notNull(),
    endDate: date('end_date', { mode: 'string' }).notNull(),
    currency: char('currency', { length: 3 }).notNull(),
    status: tripStatus('status').notNull().default('planning'),
    inviteCode: text('invite_code')
      .notNull()
      .unique()
      .references(() => inviteCode.code),
    budget: bigint('budget_minor', { mode: 'number' }),
    originName: text('origin_name'),
    origin: geometry('origin', { type: 'point', mode: 'xy', srid: 4326 }),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => user.id),
    ...timestamps,
  },
  (table) => [
    check('trips_dates_check', sql`${table.endDate} >= ${table.startDate}`),
    check('trips_budget_check', sql`${table.budget} >= 0`),
  ],
);

export const tripMember = pgTable(
  'trip_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').references(() => user.id, { onDelete: 'cascade' }),
    guestName: text('guest_name'),
    role: memberRole('role').notNull().default('editor'),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique('trip_members_trip_user_unique').on(table.tripId, table.userId),
    uniqueIndex('trip_members_one_owner')
      .on(table.tripId)
      .where(sql`${table.role} = 'owner'`),
    index('trip_members_user_id_idx').on(table.userId),
    check('trip_members_who_check', sql`${table.userId} is not null or ${table.guestName} is not null`),
  ],
);

export const day = pgTable(
  'days',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    date: date('date', { mode: 'string' }).notNull(),
  },
  (table) => [unique('days_trip_date_unique').on(table.tripId, table.date)],
);
