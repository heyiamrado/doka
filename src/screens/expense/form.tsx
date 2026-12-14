import { format } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  checkSplit,
  useSaveExpense,
  type Expense,
  type ExpenseCategory,
  type Share,
  type SplitInput,
  type SplitMethod,
} from '@/features/money';
import type { Member, Trip } from '@/features/planning';
import { moneyText, parseMoney } from '@/domain/money';
import { toDate } from '@/lib/dates';
import { CategoryChips, categoryLabels } from '@/screens/money/category-chips';
import { Button, DateField, MoneyInput, Screen, Text, TextField, space, toast } from '@/ui';

import { PaidBy } from './paid-by';
import { Receipt } from './receipt';
import { SplitEditor } from './split-editor';

type Props = {
  trip: Trip;
  members: Member[];
  meId?: string;
  expense?: Expense;
  shares?: Share[];
};

const startValues = (expense?: Expense, shares: Share[] = []) =>
  Object.fromEntries(
    shares.map((share) => [
      share.memberId,
      share.raw === undefined
        ? ''
        : expense?.splitMethod === 'exact'
          ? moneyText(share.raw, expense.currency)
          : String(share.raw),
    ]),
  );

function buildSplit(
  method: SplitMethod,
  included: string[],
  values: Record<string, string>,
  currency: string,
) {
  const read = (text = '') => (method === 'exact' ? (parseMoney(text, currency) ?? 0) : Number(text) || 0);
  const numbers = Object.fromEntries(Object.entries(values).map(([id, text]) => [id, read(text)]));
  if (method === 'equal') return { method, memberIds: included } satisfies SplitInput;
  if (method === 'exact') return { method, amounts: numbers } satisfies SplitInput;
  if (method === 'percent') return { method, percents: numbers } satisfies SplitInput;
  return { method, shares: numbers } satisfies SplitInput;
}

function prefill(method: SplitMethod, included: string[]): Record<string, string> {
  if (method === 'shares') return Object.fromEntries(included.map((id) => [id, '1']));
  if (method === 'percent') {
    const part = Math.floor(10000 / included.length) / 100;
    return Object.fromEntries(
      included.map((id, index) => [
        id,
        String(index === 0 ? Math.round((100 - part * (included.length - 1)) * 100) / 100 : part),
      ]),
    );
  }
  return {};
}

const defaultDate = (trip: Trip) => {
  const now = new Date();
  const start = toDate(trip.startDate);
  return now < start ? start : now;
};

export function ExpenseForm({ trip, members, meId, expense, shares }: Props) {
  const save = useSaveExpense(trip.id);
  const everyone = members.map((member) => member.id);
  const [amount, setAmount] = useState(expense?.amount ?? 0);
  const [currency, setCurrency] = useState(expense?.currency ?? trip.currency);
  const [title, setTitle] = useState(expense?.title ?? '');
  const [category, setCategory] = useState<ExpenseCategory>(expense?.category ?? 'food');
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? meId ?? everyone[0] ?? '');
  const [date, setDate] = useState(expense ? new Date(expense.spentAt) : defaultDate(trip));
  const [method, setMethod] = useState<SplitMethod>(expense?.splitMethod ?? 'equal');
  const [included, setIncluded] = useState(shares?.map((share) => share.memberId) ?? everyone);
  const [values, setValues] = useState<Record<string, string>>(startValues(expense, shares));
  const [receipt, setReceipt] = useState(expense?.receipt);

  const split = buildSplit(method, included, values, currency);
  const isReady = amount > 0 && paidBy !== '' && checkSplit(amount, split).isValid;
  const name = title.trim() || categoryLabels[category];

  const submit = () =>
    save.mutate(
      {
        id: expense?.id,
        input: {
          title: name,
          category,
          amount,
          currency,
          paidBy,
          spentAt: format(date, "yyyy-MM-dd'T'HH:mm:ss"),
          split,
          receipt,
        },
      },
      {
        onSuccess: () => {
          router.back();
          toast(expense ? `${name} saved` : `${name} added`);
        },
        onError: (error) => toast(error.message || "Couldn't save the expense.", { isError: true }),
      },
    );

  return (
    <View style={styles.screen}>
      <Screen>
        <MoneyInput
          label="How much?"
          value={amount}
          currency={currency}
          onChange={setAmount}
          onCurrencyChange={setCurrency}
          autoOpen={!expense}
        />
        <TextField
          label="What for?"
          placeholder={categoryLabels[category]}
          value={title}
          onChangeText={setTitle}
          maxLength={60}
        />
        <CategoryChips value={category} onChange={setCategory} />
        <View style={styles.block}>
          <Text variant="callout" tone="muted">
            Paid by
          </Text>
          <PaidBy members={members} value={paidBy} meId={meId} onChange={setPaidBy} />
        </View>
        <View style={styles.block}>
          <Text variant="callout" tone="muted">
            Split
          </Text>
          <SplitEditor
            members={members}
            method={method}
            included={included}
            values={values}
            amount={amount}
            currency={currency}
            split={split}
            onMethod={(next) => {
              setMethod(next);
              setValues(prefill(next, included));
            }}
            onToggle={(id) =>
              setIncluded(included.includes(id) ? included.filter((item) => item !== id) : [...included, id])
            }
            onValue={(id, text) => setValues({ ...values, [id]: text })}
          />
        </View>
        <DateField label="Date" value={date} onChange={setDate} />
        <View style={styles.block}>
          <Text variant="callout" tone="muted">
            Receipt
          </Text>
          <Receipt uri={receipt} onChange={setReceipt} />
        </View>
        <Button
          title={expense ? 'Save changes' : 'Add expense'}
          disabled={!isReady}
          loading={save.isPending}
          onPress={submit}
        />
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  block: {
    gap: space.sm,
  },
});
