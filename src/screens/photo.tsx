import { format } from 'date-fns';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gallery, fitContainer } from 'react-native-zoom-toolkit';

import { useSession } from '@/features/auth';
import { usePhotos, useRemovePhoto, useRestorePhoto, useUpdatePhoto, type Photo } from '@/features/journey';
import { useCanEdit } from '@/features/planning';
import { EmptyState, Button, Icon, Text, radius, space, toast } from '@/ui';

const dark = '#05070F';
const light = '#F5F7FF';

function Caption({
  photo,
  canEdit,
  onSave,
}: {
  photo: Photo;
  canEdit: boolean;
  onSave: (caption: string) => void;
}) {
  const [text, setText] = useState(photo.caption ?? '');
  if (!canEdit) {
    return photo.caption ? (
      <Text variant="body" style={styles.light}>
        {photo.caption}
      </Text>
    ) : null;
  }
  return (
    <TextInput
      value={text}
      onChangeText={setText}
      onEndEditing={() => text !== (photo.caption ?? '') && onSave(text.trim())}
      onBlur={() => text !== (photo.caption ?? '') && onSave(text.trim())}
      placeholder="Add a caption"
      placeholderTextColor="#8A93AD"
      returnKeyType="done"
      maxLength={140}
      accessibilityLabel="Caption"
      style={styles.input}
    />
  );
}

export function PhotoViewer({ tripId, photoId }: { tripId: string; photoId: string }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const photos = usePhotos(tripId);
  const canEdit = useCanEdit(tripId);
  const userId = useSession().data?.userId;
  const update = useUpdatePhoto(tripId);
  const remove = useRemovePhoto(tripId);
  const restore = useRestorePhoto(tripId);
  const start = photos.data?.find((photo) => photo.id === photoId);
  const [index, setIndex] = useState<number>();

  if (photos.isSuccess && !start) {
    return (
      <EmptyState title="This photo is gone" message="It may have been deleted." pose="oops">
        <Button title="Close" onPress={() => router.back()} />
      </EmptyState>
    );
  }
  if (!photos.data || !start) return <View style={styles.screen} />;

  const set = photos.data.filter((photo) =>
    start.sessionId
      ? photo.sessionId === start.sessionId
      : start.stopId
        ? photo.stopId === start.stopId
        : photo.id === start.id,
  );
  const current = Math.min(index ?? set.findIndex((photo) => photo.id === start.id), set.length - 1);
  const photo = set[current];
  const close = () => router.back();

  const deletePhoto = (item: Photo) =>
    remove.mutate(item.id, {
      onSuccess: (removed) => {
        if (set.length === 1) close();
        else setIndex(Math.max(0, current - 1));
        toast('Photo deleted', { action: { label: 'Undo', onPress: () => restore.mutate(removed) } });
      },
      onError: () => toast("Couldn't delete the photo.", { isError: true }),
    });

  return (
    <View style={styles.screen}>
      <Gallery
        data={set}
        initialIndex={current}
        keyExtractor={(item) => item.id}
        onIndexChange={setIndex}
        onVerticalPull={({ translateY, released }) => {
          if (released && Math.abs(translateY) > 120) close();
        }}
        renderItem={(item) => (
          <Image
            source={item.uri}
            style={fitContainer(item.width / item.height || 1, { width, height })}
            contentFit="contain"
            accessibilityLabel={item.caption ?? 'Photo'}
          />
        )}
      />
      <View style={[styles.top, { paddingTop: insets.top + space.sm }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={close}>
          <Icon name={{ ios: 'xmark', android: 'close' }} size={24} color={light} />
        </Pressable>
        <Text variant="headline" style={styles.light}>
          {current + 1} / {set.length}
        </Text>
        {canEdit && photo ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete photo"
            hitSlop={12}
            onPress={() => deletePhoto(photo)}
          >
            <Icon name={{ ios: 'trash', android: 'delete' }} size={22} color={light} />
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
      {photo ? (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + space.lg }]}>
          <Caption
            key={photo.id}
            photo={photo}
            canEdit={canEdit}
            onSave={(caption) =>
              update.mutate(
                { id: photo.id, caption: caption || undefined },
                { onError: () => toast("Couldn't save the caption.", { isError: true }) },
              )
            }
          />
          <View style={styles.meta}>
            <Text variant="caption" style={styles.muted}>
              {format(photo.takenAt, 'EEE d MMM · HH:mm')}
            </Text>
            {photo.stopId && photo.userId === userId ? (
              <Pressable
                accessibilityRole="switch"
                accessibilityLabel="Show on the place page"
                accessibilityHint="Public moments are visible to every traveler"
                accessibilityState={{ checked: !!photo.isPublic }}
                onPress={() =>
                  update.mutate(
                    { id: photo.id, isPublic: !photo.isPublic },
                    {
                      onSuccess: (saved) =>
                        toast(saved.isPublic ? 'Shared on the place page' : 'Only your trip can see it'),
                      onError: () => toast("Couldn't change sharing.", { isError: true }),
                    },
                  )
                }
                style={[styles.share, photo.isPublic ? styles.shared : null]}
              >
                <Icon
                  name={
                    photo.isPublic ? { ios: 'globe', android: 'public' } : { ios: 'lock', android: 'lock' }
                  }
                  size={14}
                  color={photo.isPublic ? dark : light}
                />
                <Text variant="caption" style={photo.isPublic ? styles.darkText : styles.light}>
                  {photo.isPublic ? 'Public' : 'Only trip'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: dark,
  },
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
    backgroundColor: 'rgba(5,7,15,0.55)',
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: space.xs,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: 'rgba(5,7,15,0.55)',
  },
  light: {
    color: light,
  },
  muted: {
    color: '#A9B2CC',
  },
  input: {
    color: light,
    fontSize: 16,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  spacer: {
    width: 22,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  share: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  shared: {
    backgroundColor: light,
  },
  darkText: {
    color: dark,
    fontWeight: '700',
  },
});
