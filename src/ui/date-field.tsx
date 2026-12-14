import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from './icon';
import { Text } from './text';
import { radius, space, touch, useTheme } from './theme';

type Props = {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  minimum?: Date;
};

export function DateField({ label, value, onChange, minimum }: Props) {
  const { colors } = useTheme();
  const open = () =>
    DateTimePickerAndroid.open({
      value,
      minimumDate: minimum,
      mode: 'date',
      onChange: (event, date) => {
        if (event.type === 'set' && date) onChange(date);
      },
    });

  return (
    <View style={[styles.row, { backgroundColor: colors.fill }]}>
      <Icon name={{ ios: 'calendar', android: 'calendar_today' }} size={20} color={colors.textMuted} />
      <Text variant="callout" tone="muted" style={styles.label}>
        {label}
      </Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker
          value={value}
          minimumDate={minimum}
          mode="date"
          display="compact"
          accentColor={colors.primary}
          onChange={(_, date) => date && onChange(date)}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${format(value, 'PPP')}`}
          onPress={open}
        >
          <Text variant="headline" tone="primary">
            {format(value, 'EEE, MMM d')}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touch + 10,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  label: {
    flex: 1,
  },
});
