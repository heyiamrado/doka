import type { RequestHandler } from 'express';

import type { NewSettlement, SavedExpense } from '../schemas/money.js';
import * as money from '../services/money.js';

type Params = { tripId: string; expenseId: string; settlementId: string };

const paramsOf = (params: unknown) => params as Params;

export const expenses: RequestHandler = async (_req, res) => {
  res.json(await money.expenses(paramsOf(res.locals.input.params).tripId));
};

export const saveExpense: RequestHandler = async (_req, res) => {
  const { tripId, expenseId } = paramsOf(res.locals.input.params);
  const body = res.locals.input.body as SavedExpense;
  res.json(await money.saveExpense(tripId, expenseId, res.locals.userId as string, body));
};

export const removeExpense: RequestHandler = async (_req, res) => {
  const { tripId, expenseId } = paramsOf(res.locals.input.params);
  await money.removeExpense(tripId, expenseId);
  res.status(204).end();
};

export const attachReceipt: RequestHandler = async (req, res) => {
  const { tripId, expenseId } = paramsOf(res.locals.input.params);
  res.json(await money.attachReceipt(tripId, expenseId, req.file?.buffer ?? Buffer.alloc(0)));
};

export const clearReceipt: RequestHandler = async (_req, res) => {
  const { tripId, expenseId } = paramsOf(res.locals.input.params);
  res.json(await money.clearReceipt(tripId, expenseId));
};

export const settlements: RequestHandler = async (_req, res) => {
  res.json(await money.settlements(paramsOf(res.locals.input.params).tripId));
};

export const settle: RequestHandler = async (_req, res) => {
  const { tripId, settlementId } = paramsOf(res.locals.input.params);
  const body = res.locals.input.body as NewSettlement;
  res.json(await money.settle(tripId, settlementId, res.locals.userId as string, body));
};
