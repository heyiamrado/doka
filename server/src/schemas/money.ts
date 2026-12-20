import { z } from 'zod';

const minor = z.number().int().min(0).max(1e13);

const when = z.iso.datetime({ offset: true });

export const expenseParams = z.object({ tripId: z.uuid(), expenseId: z.uuid() }).strict();

export const settlementParams = z.object({ tripId: z.uuid(), settlementId: z.uuid() }).strict();

export const savedExpense = z
  .object({
    title: z.string().trim().min(1).max(100),
    category: z.enum(['food', 'transport', 'stay', 'tickets', 'shopping', 'other']),
    amount: minor.min(1),
    currency: z.string().regex(/^[A-Z]{3}$/),
    rate: z.number().positive().max(1e9),
    baseAmount: minor,
    paidBy: z.uuid(),
    stopId: z.uuid().nullable().default(null),
    spentAt: z.iso.datetime({ local: true }),
    splitMethod: z.enum(['equal', 'exact', 'percent', 'shares']),
    shares: z
      .array(
        z
          .object({ id: z.uuid(), memberId: z.uuid(), amount: minor, raw: z.number().min(0).optional() })
          .strict(),
      )
      .min(1)
      .max(50)
      .refine(
        (rows) => new Set(rows.map((row) => row.memberId)).size === rows.length,
        'One share per member',
      ),
    updatedAt: when,
  })
  .strict();

export const newSettlement = z
  .object({ from: z.uuid(), to: z.uuid(), amount: minor.min(1), settledAt: when })
  .strict()
  .refine((input) => input.from !== input.to, 'Pay someone else');

export type SavedExpense = z.infer<typeof savedExpense>;

export type NewSettlement = z.infer<typeof newSettlement>;
