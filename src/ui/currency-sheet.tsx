import { data } from 'currency-codes';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Modal, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { commonCurrencies } from '@/domain/currencies';
import { currencySymbol } from '@/domain/money';
import { useRecentCurrencies } from '@/lib/recent-currencies';

import { Button } from './button';
import { Icon } from './icon';
import { Text } from './text';
import { TextField } from './text-field';
import { radius, space, useTheme } from './theme';

const funds = new Set(['BOV', 'CHE', 'CHW', 'CLF', 'COU', 'MXV', 'USN', 'UYI', 'UYW']);
const money = new Set(['XAF', 'XOF', 'XCD', 'XPF']);
const all = data.filter(
  (item) => (!item.code.startsWith('X') || money.has(item.code)) && !funds.has(item.code),
);
const byCode = new Map(all.map((item) => [item.code, item]));

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

type Props = {
  visible: boolean;
  value: string;
  onSelect: (code: string) => void;
  onClose: () => void;
};

export function CurrencySheet({ visible, value, onSelect, onClose }: Props) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const recent = useRecentCurrencies((state) => state.codes);
  const remember = useRecentCurrencies((state) => state.add);
  const wanted = plain(query.trim());
  const matches = all.filter((item) =>
    [item.code, item.currency, ...item.countries].some((text) => plain(text).includes(wanted)),
  );
  const pick = (codes: string[]) => codes.flatMap((code) => byCode.get(code) ?? []);
  const recentItems = pick(recent.filter((code) => !commonCurrencies.includes(code)));
  const sections = [
    ...(wanted === '' ? [{ title: 'Common', data: pick(commonCurrencies) }] : []),
    ...(wanted === '' && recentItems.length > 0 ? [{ title: 'Recent', data: recentItems }] : []),
    { title: wanted === '' ? 'All currencies' : 'Results', data: matches },
  ];

  const choose = (code: string) => {
    Haptics.selectionAsync();
    remember(code);
    onSelect(code);
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: colors.bg }]}>
        <View style={styles.header}>
          <Text variant="title" accessibilityRole="header" style={styles.title}>
            Currency
          </Text>
          <Button title="Done" variant="ghost" size="sm" onPress={onClose} />
        </View>
        <View style={styles.search}>
          <TextField
            label="Search"
            icon={{ ios: 'magnifyingglass', android: 'search' }}
            placeholder="Code, name or country"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>
        <SectionList
          sections={sections}
          keyExtractor={(item, index) => `${item.code}-${index}`}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.list}
          renderSectionHeader={({ section }) => (
            <Text variant="caption" tone="muted" style={styles.section}>
              {section.title.toUpperCase()}
            </Text>
          )}
          ListEmptyComponent={
            <Text tone="muted" style={styles.empty}>
              No currency matches “{query.trim()}”.
            </Text>
          }
          renderItem={({ item }) => {
            const isSelected = item.code === value;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${item.code}, ${item.currency}`}
                onPress={() => choose(item.code)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: isSelected ? colors.primarySoft : pressed ? colors.fill : 'transparent',
                  },
                ]}
              >
                <Text variant="headline" style={styles.code}>
                  {item.code}
                </Text>
                <Text variant="callout" tone="muted" numberOfLines={1} style={styles.name}>
                  {item.currency}
                </Text>
                <Text variant="callout" tone={isSelected ? 'primary' : 'muted'}>
                  {currencySymbol(item.code)}
                </Text>
                {isSelected ? (
                  <Icon name={{ ios: 'checkmark', android: 'check' }} size={18} color={colors.primary} />
                ) : null}
              </Pressable>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
  },
  title: {
    flex: 1,
  },
  search: {
    padding: space.lg,
  },
  list: {
    paddingHorizontal: space.sm,
    paddingBottom: space.xxxl,
  },
  section: {
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.xs,
    letterSpacing: 0.6,
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    borderCurve: 'continuous',
  },
  code: {
    width: 48,
  },
  name: {
    flex: 1,
  },
  empty: {
    textAlign: 'center',
    paddingVertical: space.xl,
  },
});
