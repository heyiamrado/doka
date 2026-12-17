import { Image } from 'expo-image';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Doka, Icon, Silhouette, Text, radius, space } from '@/ui';

import { Guilloche } from './guilloche';

const paper = '#FFFDF8';
const ink = '#0F1B3D';
const faint = '#7A86A3';
const blue = '#2A5CF2';
const mono = Platform.select({ ios: 'Menlo', default: 'monospace' });

const zone = (text: string) =>
  text
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '<')
    .padEnd(30, '<')
    .slice(0, 30);

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text variant="caption" style={styles.label}>
        {label}
      </Text>
      <Text variant="headline" numberOfLines={1} style={{ color: ink }}>
        {value}
      </Text>
    </View>
  );
}

type Props = {
  name: string;
  username?: string | null;
  home: string;
  photo?: string | null;
  isBusy?: boolean;
  onPhoto?: () => void;
};

export function Passport({ name, username, home, photo, isBusy, onPhoto }: Props) {
  const handle = username ? `@${username}` : '—';
  const [given = '', ...rest] = name.split(' ');
  const family = rest.join(' ') || given;
  return (
    <View style={styles.page}>
      <View style={styles.band}>
        <Text variant="caption" style={styles.title}>
          PASSPORT
        </Text>
        <Text variant="caption" style={styles.issuer}>
          TRIPWITHDOKA
        </Text>
      </View>
      <View style={styles.body}>
        <Guilloche />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={photo ? 'Change profile photo' : 'Add profile photo'}
          onPress={onPhoto}
          disabled={!onPhoto || isBusy}
          style={({ pressed }) => [styles.photo, { opacity: pressed ? 0.75 : 1 }]}
        >
          {photo ? (
            <Image source={photo} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
          ) : (
            <Silhouette size={64} />
          )}
          {isBusy ? <ActivityIndicator style={StyleSheet.absoluteFill} color={blue} /> : null}
          {onPhoto ? (
            <View style={styles.camera}>
              <Icon name={{ ios: 'camera.fill', android: 'photo_camera' }} size={12} color="#FFFFFF" />
            </View>
          ) : null}
        </Pressable>
        <View style={styles.fields}>
          <Field label="NAME" value={name} />
          <Field label="USERNAME" value={handle} />
          <Field label="HOME CURRENCY" value={home} />
        </View>
      </View>
      <View style={styles.zone}>
        <View style={styles.lines}>
          <Text numberOfLines={1} ellipsizeMode="clip" style={styles.mono}>
            {zone(`P<TWD<${family}<<${given}`)}
          </Text>
          <Text numberOfLines={1} ellipsizeMode="clip" style={styles.mono}>
            {zone(`${username ?? given}<<${home}`)}
          </Text>
        </View>
        <View style={styles.seal}>
          <Doka pose="hello" size={64} hasPack />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: paper,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    overflow: 'hidden',
    boxShadow: '0 6px 18px rgba(15, 27, 61, 0.14)',
  },
  band: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    backgroundColor: blue,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 3,
  },
  issuer: {
    color: 'rgba(255, 255, 255, 0.75)',
    letterSpacing: 1.5,
  },
  body: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.md,
  },
  photo: {
    width: 76,
    height: 96,
    borderRadius: 6,
    backgroundColor: '#EAF1FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  camera: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: blue,
    borderWidth: 2,
    borderColor: paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fields: {
    flex: 1,
    gap: space.xs,
  },
  field: {
    gap: 0,
  },
  label: {
    color: faint,
    fontSize: 10,
    letterSpacing: 1.2,
    fontWeight: '600',
  },
  lines: {
    flex: 1,
    gap: 2,
    overflow: 'hidden',
  },
  seal: {
    width: 64,
    height: 56,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'visible',
  },
  zone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E3DCCB',
  },
  mono: {
    fontFamily: mono,
    fontSize: 12,
    letterSpacing: 1.5,
    color: faint,
  },
});
