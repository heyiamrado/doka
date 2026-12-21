import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  char,
  check,
  date,
  doublePrecision,
  foreignKey,
  geometry,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { categories } from '../categories.js';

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
    index('trips_created_by_idx').on(table.createdBy),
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
  (table) => [
    unique('days_trip_date_unique').on(table.tripId, table.date),
    unique('days_id_trip_unique').on(table.id, table.tripId),
  ],
);

export const expenseCategory = pgEnum('expense_category', [
  'food',
  'transport',
  'stay',
  'tickets',
  'shopping',
  'other',
]);

export const budgetCategory = pgTable(
  'budget_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    category: expenseCategory('category').notNull(),
    limit: bigint('limit_minor', { mode: 'number' }),
    extra: bigint('extra_minor', { mode: 'number' }).notNull().default(0),
  },
  (table) => [
    unique('budget_categories_trip_category_unique').on(table.tripId, table.category),
    check('budget_categories_amounts_check', sql`${table.limit} >= 0 and ${table.extra} >= 0`),
  ],
);

export const splitMethod = pgEnum('split_method', ['equal', 'exact', 'percent', 'shares']);

export const expense = pgTable(
  'expenses',
  {
    id: uuid('id').primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    category: expenseCategory('category').notNull(),
    amount: bigint('amount_minor', { mode: 'number' }).notNull(),
    currency: char('currency', { length: 3 }).notNull(),
    rate: doublePrecision('fx_rate').notNull(),
    baseAmount: bigint('base_amount_minor', { mode: 'number' }).notNull(),
    paidBy: uuid('paid_by')
      .notNull()
      .references(() => tripMember.id, { onDelete: 'no action' }),
    stopId: uuid('stop_id'),
    receipt: text('receipt_key'),
    spentAt: timestamp('spent_at', { mode: 'string' }).notNull(),
    splitMethod: splitMethod('split_method').notNull(),
    createdBy: uuid('created_by').references(() => user.id, { onDelete: 'set null' }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    index('expenses_trip_spent_idx').on(table.tripId, table.spentAt),
    index('expenses_paid_by_idx').on(table.paidBy),
    index('expenses_created_by_idx').on(table.createdBy),
    check(
      'expenses_amounts_check',
      sql`${table.amount} > 0 and ${table.baseAmount} >= 0 and ${table.rate} > 0`,
    ),
  ],
);

export const share = pgTable(
  'expense_shares',
  {
    id: uuid('id').primaryKey(),
    expenseId: uuid('expense_id')
      .notNull()
      .references(() => expense.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => tripMember.id, { onDelete: 'no action' }),
    amount: bigint('amount_minor', { mode: 'number' }).notNull(),
    raw: doublePrecision('raw'),
  },
  (table) => [
    unique('expense_shares_expense_member_unique').on(table.expenseId, table.memberId),
    index('expense_shares_member_idx').on(table.memberId),
    check('expense_shares_amount_check', sql`${table.amount} >= 0`),
  ],
);

export const settlement = pgTable(
  'settlements',
  {
    id: uuid('id').primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    from: uuid('from_member')
      .notNull()
      .references(() => tripMember.id, { onDelete: 'no action' }),
    to: uuid('to_member')
      .notNull()
      .references(() => tripMember.id, { onDelete: 'no action' }),
    amount: bigint('amount_minor', { mode: 'number' }).notNull(),
    settledAt: timestamp('settled_at', { withTimezone: true }).notNull(),
    createdBy: uuid('created_by').references(() => user.id, { onDelete: 'set null' }),
  },
  (table) => [
    index('settlements_trip_idx').on(table.tripId, table.settledAt),
    index('settlements_from_idx').on(table.from),
    index('settlements_to_idx').on(table.to),
    index('settlements_created_by_idx').on(table.createdBy),
    check('settlements_check', sql`${table.amount} > 0 and ${table.from} <> ${table.to}`),
  ],
);

export const fxRate = pgTable(
  'fx_rates',
  {
    base: char('base', { length: 3 }).notNull(),
    quote: char('quote', { length: 3 }).notNull(),
    rate: doublePrecision('rate').notNull(),
    asOf: timestamp('as_of', { withTimezone: true }).notNull(),
    fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.base, table.quote] }),
    check('fx_rates_rate_check', sql`${table.rate} > 0`),
  ],
);

export const sessionStatus = pgEnum('session_status', ['active', 'paused', 'ended']);

export const daySession = pgTable(
  'day_sessions',
  {
    id: uuid('id').primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    dayId: uuid('day_id')
      .notNull()
      .references(() => day.id, { onDelete: 'cascade' }),
    status: sessionStatus('status').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (table) => [
    index('day_sessions_trip_user_idx').on(table.tripId, table.userId),
    index('day_sessions_user_idx').on(table.userId),
    index('day_sessions_day_idx').on(table.dayId),
  ],
);

export const trackPoint = pgTable(
  'track_points',
  {
    sessionId: uuid('session_id')
      .notNull()
      .references(() => daySession.id, { onDelete: 'cascade' }),
    at: timestamp('at', { withTimezone: true }).notNull(),
    lat: doublePrecision('lat').notNull(),
    lng: doublePrecision('lng').notNull(),
    gap: boolean('gap').notNull().default(false),
  },
  (table) => [primaryKey({ columns: [table.sessionId, table.at] })],
);

export const checkIn = pgTable(
  'check_ins',
  {
    id: uuid('id').primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    placeId: text('place_id').notNull(),
    stopId: uuid('stop_id'),
    sessionId: uuid('session_id'),
    lat: doublePrecision('lat').notNull(),
    lng: doublePrecision('lng').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull(),
    points: jsonb('points').$type<{ key: string; points: number }[]>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('check_ins_trip_at_idx').on(table.tripId, table.at),
    index('check_ins_user_place_idx').on(table.userId, table.placeId, table.at),
  ],
);

export const stopVisit = pgEnum('stop_visit', ['arrived', 'skipped']);

export const stopSource = pgEnum('stop_source', ['check-in']);

export const stop = pgTable(
  'stops',
  {
    id: uuid('id').primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    dayId: uuid('day_id').notNull(),
    placeId: text('place_id').notNull(),
    position: text('position').notNull(),
    time: text('time'),
    notes: text('notes'),
    expectedCost: bigint('expected_cost_minor', { mode: 'number' }).notNull().default(0),
    visit: stopVisit('visit'),
    source: stopSource('source'),
    ...timestamps,
  },
  (table) => [
    foreignKey({
      name: 'stops_day_trip_fk',
      columns: [table.dayId, table.tripId],
      foreignColumns: [day.id, day.tripId],
    }).onDelete('cascade'),
    index('stops_day_position_idx').on(table.dayId, table.position),
    index('stops_trip_id_idx').on(table.tripId),
    check('stops_cost_check', sql`${table.expectedCost} >= 0`),
    check('stops_time_check', sql`${table.time} ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'`),
  ],
);

export const placeCategory = pgEnum('place_category', categories);

export const placeStatus = pgEnum('place_status', ['private', 'public', 'hidden']);

export const place = pgTable(
  'places',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    city: text('city').notNull(),
    category: placeCategory('category').notNull(),
    location: geometry('location', { type: 'point', mode: 'xy', srid: 4326 }).notNull(),
    radius: integer('radius').notNull(),
    address: text('address'),
    street: text('street'),
    village: text('village'),
    commune: text('commune'),
    district: text('district'),
    province: text('province'),
    postcode: text('postcode'),
    country: char('country', { length: 2 }),
    phone: text('phone'),
    website: text('website'),
    hours: text('hours').array(),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    link: text('link'),
    status: placeStatus('status').notNull().default('public'),
    createdBy: uuid('created_by').references(() => user.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    refreshedAt: timestamp('refreshed_at', { withTimezone: true }).notNull().defaultNow(),
    seenAt: timestamp('seen_at', { withTimezone: true }),
  },
  (table) => [
    index('places_location_idx').using('gist', table.location),
    index('places_name_idx').using('gin', sql`lower(${table.name}) gin_trgm_ops`),
    index('places_created_by_idx').on(table.createdBy),
  ],
);

export const reportReason = pgEnum('report_reason', ['wrong_spot', 'closed', 'not_real', 'duplicate']);

export const placeReport = pgTable(
  'place_reports',
  {
    placeId: text('place_id')
      .notNull()
      .references(() => place.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    reason: reportReason('reason').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.placeId, table.userId] }),
    index('place_reports_user_idx').on(table.userId),
  ],
);

export const placesUsage = pgTable(
  'places_usage',
  {
    day: date('day').notNull(),
    kind: text('kind').notNull(),
    count: integer('count').notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.day, table.kind] })],
);

export const photo = pgTable(
  'photos',
  {
    id: uuid('id').primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trip.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    sessionId: uuid('session_id'),
    stopId: uuid('stop_id'),
    placeId: text('place_id'),
    lat: doublePrecision('lat').notNull(),
    lng: doublePrecision('lng').notNull(),
    takenAt: timestamp('taken_at', { withTimezone: true }).notNull(),
    width: integer('width').notNull(),
    height: integer('height').notNull(),
    caption: text('caption'),
    isPublic: boolean('is_public').notNull().default(false),
    file: text('file'),
    ...timestamps,
  },
  (table) => [
    index('photos_trip_taken_idx').on(table.tripId, table.takenAt),
    index('photos_user_idx').on(table.userId),
    index('photos_public_place_idx')
      .on(table.placeId, table.takenAt)
      .where(sql`${table.isPublic}`),
  ],
);
