import { useState } from 'react';
import { ActionSheetIOS, Alert, Platform, StyleSheet, View } from 'react-native';

import { useSession } from '@/features/auth';
import {
  useAddGuest,
  useMembers,
  useRemoveMember,
  useSetRole,
  type Member,
  type Role,
} from '@/features/planning';
import { Avatar, Button, Card, ListRow, Pill, Skeleton, Text, TextField, space } from '@/ui';

const roleLabel: Record<Role, string> = { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' };

function useMemberMenu(tripId: string) {
  const setRole = useSetRole(tripId);
  const remove = useRemoveMember(tripId);
  return (member: Member) => {
    const next: Role = member.role === 'viewer' ? 'editor' : 'viewer';
    const actions = [
      {
        label: `Make ${roleLabel[next].toLowerCase()}`,
        run: () => setRole.mutate({ memberId: member.id, role: next }),
      },
      { label: 'Remove from trip', run: () => remove.mutate(member.id) },
    ];
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          title: member.name,
          options: [...actions.map((action) => action.label), 'Cancel'],
          destructiveButtonIndex: 1,
          cancelButtonIndex: 2,
        },
        (index) => actions[index]?.run(),
      );
      return;
    }
    Alert.alert(member.name, undefined, [
      { text: actions[0]!.label, onPress: actions[0]!.run },
      { text: actions[1]!.label, style: 'destructive', onPress: actions[1]!.run },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };
}

export function Members({
  tripId,
  isOwner,
  canEdit,
}: {
  tripId: string;
  isOwner: boolean;
  canEdit: boolean;
}) {
  const userId = useSession().data?.userId;
  const members = useMembers(tripId);
  const addGuest = useAddGuest(tripId);
  const openMenu = useMemberMenu(tripId);
  const [name, setName] = useState('');

  const add = () => {
    if (!name.trim()) return;
    addGuest.mutate(name, { onSuccess: () => setName('') });
  };

  return (
    <Card>
      <Text variant="headline">Travelers</Text>
      {members.isPending ? <Skeleton height={120} /> : null}
      {(members.data ?? []).map((member) => {
        const isMe = member.userId === userId;
        const canManage = isOwner && !isMe && member.role !== 'owner';
        return (
          <ListRow
            key={member.id}
            title={isMe ? `${member.name} (you)` : member.name}
            subtitle={member.userId ? undefined : 'Guest'}
            leading={<Avatar name={member.name} photo={member.photo} size={36} />}
            trailing={
              <Pill label={roleLabel[member.role]} tone={member.role === 'owner' ? 'primary' : 'neutral'} />
            }
            onPress={canManage ? () => openMenu(member) : undefined}
          />
        );
      })}
      {canEdit ? (
        <View style={styles.add}>
          <View style={styles.grow}>
            <TextField
              label="Add a guest"
              placeholder="Name"
              value={name}
              onChangeText={setName}
              onSubmitEditing={add}
              returnKeyType="done"
            />
          </View>
          <Button
            title="Add"
            variant="secondary"
            loading={addGuest.isPending}
            onPress={add}
            style={styles.button}
          />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  add: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.sm,
  },
  grow: {
    flex: 1,
  },
  button: {
    minHeight: 54,
  },
});
