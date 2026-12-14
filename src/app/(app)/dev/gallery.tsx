import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  Avatar,
  AvatarStack,
  Button,
  Card,
  Chip,
  ChipGroup,
  EmptyState,
  IconButton,
  ListRow,
  Doka,
  ProgressBar,
  SegmentedControl,
  Skeleton,
  Text,
  legColors,
  palette,
  radius,
  space,
  useTheme,
  type DokaPose,
  type TextTone,
} from '@/ui';
import { MoneyGallery } from '@/screens/money/gallery';

const friends = [
  { name: 'Jane Traveler' },
  { name: 'Sok Dara' },
  { name: 'Mina Park' },
  { name: 'Leo Chan' },
  { name: 'Ana Ruiz' },
];
const poses: DokaPose[] = ['hello', 'cheer', 'explore', 'oops', 'mark', 'shy'];
const tones: TextTone[] = ['default', 'muted', 'primary', 'success', 'warning', 'danger'];
const categories = [
  { value: 'food', label: 'Food' },
  { value: 'transport', label: 'Transport' },
  { value: 'stay', label: 'Stay' },
  { value: 'tickets', label: 'Tickets' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}

export default function GalleryScreen() {
  const { colors, scheme } = useTheme();
  const [period, setPeriod] = useState('day');
  const [picked, setPicked] = useState<string[]>(['food']);
  const [isOn, setIsOn] = useState(true);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <Section title={`Colors · ${scheme}`}>
        <View style={styles.wrap}>
          {Object.entries(palette[scheme]).map(([name, value]) => (
            <View key={name} style={styles.swatch}>
              <View style={[styles.chipColor, { backgroundColor: value, borderColor: colors.border }]} />
              <Text variant="caption" tone="muted">
                {name}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.row}>
          {legColors.map((color) => (
            <View key={color} style={[styles.leg, { backgroundColor: color }]} />
          ))}
        </View>
      </Section>

      <Section title="Type">
        <Text variant="display">Display</Text>
        <Text variant="title">Title</Text>
        <Text variant="headline">Headline</Text>
        <Text>Body text for longer reading.</Text>
        <Text variant="callout">Callout</Text>
        <Text variant="caption">Caption</Text>
        <View style={styles.wrap}>
          {tones.map((tone) => (
            <Text key={tone} tone={tone}>
              {tone}
            </Text>
          ))}
        </View>
      </Section>

      <Section title="Doka">
        <View style={styles.wrap}>
          {poses.map((pose) => (
            <View key={pose} style={styles.swatch}>
              <Doka pose={pose} size={96} />
              <Text variant="caption" tone="muted">
                {pose}
              </Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Buttons">
        <Button title="Primary" />
        <Button title="Secondary" variant="secondary" />
        <Button title="Ghost" variant="ghost" />
        <Button title="Delete trip" variant="danger" />
        <View style={styles.row}>
          <Button title="Small" size="sm" />
          <Button title="Loading" size="sm" loading />
          <Button title="Disabled" size="sm" disabled />
        </View>
        <Button title="Large" size="lg" />
        <View style={styles.row}>
          <IconButton icon={{ ios: 'plus', android: 'add' }} label="Add" filled />
          <IconButton icon={{ ios: 'camera', android: 'photo_camera' }} label="Camera" />
          <IconButton icon={{ ios: 'mappin.and.ellipse', android: 'location_on' }} label="Check in" />
        </View>
      </Section>

      <Section title="Chips & segments">
        <View style={styles.row}>
          <Chip label="Toggle" selected={isOn} onPress={() => setIsOn(!isOn)} />
          <Chip label="Plain" />
        </View>
        <ChipGroup options={categories} selected={picked} onChange={setPicked} multiple />
        <SegmentedControl
          options={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'trip', label: 'Trip' },
          ]}
          value={period}
          onChange={setPeriod}
        />
      </Section>

      <Section title="Money">
        <MoneyGallery />
      </Section>

      <Section title="Cards & rows">
        <Card>
          <ListRow
            title="Kampot by the river"
            subtitle="Day 3 of 7 · 5 travelers"
            leading={<Avatar name="Kampot Trip" />}
            trailing={<AvatarStack people={friends} />}
            onPress={() => {}}
          />
          <ListRow
            title="Ramen at Ichiran"
            subtitle="Food · ¥1,980"
            leading={<Avatar name="Jane Traveler" />}
          />
        </Card>
        <Card>
          <Text variant="headline">Food budget</Text>
          <ProgressBar ratio={0.45} label="Food 45 percent used" />
          <ProgressBar ratio={0.86} label="Transport 86 percent used" />
          <ProgressBar ratio={1.2} label="Shopping over budget" />
        </Card>
      </Section>

      <Section title="Loading">
        <Card>
          <View style={styles.row}>
            <Skeleton width={40} height={40} round />
            <View style={styles.fill}>
              <Skeleton width="70%" />
              <Skeleton width="40%" height={12} />
            </View>
          </View>
        </Card>
      </Section>

      <Section title="Empty state">
        <EmptyState title="No spending yet" message="Tap + to log your first expense.">
          <Button title="Add expense" size="sm" />
        </EmptyState>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: space.lg,
    gap: space.xxl,
    paddingBottom: space.xxxl,
  },
  section: {
    gap: space.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.md,
  },
  swatch: {
    alignItems: 'center',
    gap: space.xs,
  },
  chipColor: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  leg: {
    width: 32,
    height: 8,
    borderRadius: radius.pill,
  },
  fill: {
    flex: 1,
    gap: space.sm,
  },
});
