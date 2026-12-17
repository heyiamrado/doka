import { Platform, StyleSheet, View } from 'react-native';

import { Doka, Text, radius, space } from '@/ui';

import { Guilloche } from './guilloche';

const paper = '#FFFDF8';
const ink = '#0F1B3D';
const faint = '#7A86A3';
const blue = '#2A5CF2';
const mono = Platform.select({ ios: 'Menlo', default: 'monospace' });

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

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

export function Passport({ name, email, home }: { name: string; email: string; home: string }) {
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
        <View style={styles.photo}>
          <Text style={styles.initials}>{initials(name)}</Text>
        </View>
        <View style={styles.fields}>
          <Field label="NAME" value={name} />
          <Field label="EMAIL" value={email} />
          <Field label="HOME CURRENCY" value={home} />
        </View>
      </View>
      <View style={styles.zone}>
        <View style={styles.lines}>
          <Text numberOfLines={1} ellipsizeMode="clip" style={styles.mono}>
            {zone(`P<TWD<${family}<<${given}`)}
          </Text>
          <Text numberOfLines={1} ellipsizeMode="clip" style={styles.mono}>
            {zone(`${email.split('@')[0] ?? ''}<<${home}`)}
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
  },
  initials: {
    color: blue,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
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
