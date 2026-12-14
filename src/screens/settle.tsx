import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSettle, useSettlements, useTransfers, type Transfer } from '@/features/money';
import { useCanEdit, useMembers, useMyMember, useTrip } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { Avatar, Button, Card, Doka, MoneyText, Screen, Skeleton, Text, space, toast } from '@/ui';

export function Settle({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId);
  const members = useMembers(tripId);
  const me = useMyMember(tripId);
  const transfers = useTransfers(tripId);
  const settlements = useSettlements(tripId);
  const canEdit = useCanEdit(tripId);
  const settle = useSettle(tripId);
  const [cheers, setCheers] = useState(0);
  const [paying, setPaying] = useState<string>();

  if (!trip.data || !members.data || !transfers.data || !settlements.data) {
    return (
      <Screen>
        <Skeleton height={140} />
        <Skeleton height={72} />
        <Skeleton height={72} />
      </Screen>
    );
  }

  const currency = trip.data.currency;
  const names = new Map(members.data.map((member) => [member.id, member.name]));
  const nameOf = (id: string) => (id === me?.id ? 'You' : (names.get(id) ?? 'Someone'));
  const objectOf = (id: string) => (id === me?.id ? 'you' : nameOf(id));
  const key = (transfer: Transfer) => `${transfer.from}-${transfer.to}`;
  const isSquare = transfers.data.length === 0;

  const markPaid = (transfer: Transfer) => {
    setPaying(key(transfer));
    settle.mutate(transfer, {
      onSuccess: () => {
        setCheers(cheers + 1);
        toast(
          `${nameOf(transfer.from)} paid ${nameOf(transfer.to)} ${formatMoney(transfer.amount, currency)}`,
        );
      },
      onError: () => toast("Couldn't record the payment.", { isError: true }),
      onSettled: () => setPaying(undefined),
    });
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <Doka key={cheers} pose={isSquare || cheers > 0 ? 'cheer' : 'mark'} size={132} />
        <Text variant="title" style={styles.center}>
          {isSquare ? 'Everyone is square' : 'Settle up'}
        </Text>
        <Text tone="muted" style={styles.center}>
          {isSquare
            ? 'No one owes anything. Doka is very proud of this group.'
            : `${transfers.data.length === 1 ? 'One payment evens' : `${transfers.data.length} payments even`} out the group.`}
        </Text>
      </View>

      {transfers.data.map((transfer) => (
        <Card key={key(transfer)}>
          <View style={styles.row}>
            <Avatar name={names.get(transfer.from) ?? '?'} size={40} />
            <View style={styles.grow}>
              <Text variant="headline" numberOfLines={1}>
                {nameOf(transfer.from)} → {nameOf(transfer.to)}
              </Text>
              <MoneyText amount={transfer.amount} currency={currency} variant="title" tone="primary" />
            </View>
            <Avatar name={names.get(transfer.to) ?? '?'} size={40} />
          </View>
          {canEdit ? (
            <Button
              title="Mark paid"
              size="sm"
              loading={paying === key(transfer)}
              disabled={paying !== undefined}
              onPress={() => markPaid(transfer)}
            />
          ) : null}
        </Card>
      ))}

      {settlements.data.length > 0 ? (
        <Card>
          <Text variant="headline">Payments made</Text>
          {settlements.data.map((settlement) => (
            <View key={settlement.id} style={styles.row}>
              <Text variant="callout" style={styles.grow} numberOfLines={1}>
                {nameOf(settlement.from)} paid {objectOf(settlement.to)}
              </Text>
              <MoneyText amount={settlement.amount} currency={currency} variant="callout" tone="muted" />
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
  },
  center: {
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
});
