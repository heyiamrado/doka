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
  mode?: 'date' | 'time';
};

const formats = { date: ['EEE, MMM d', 'PPP'], time: ['HH:mm', 'p'] } as const;

export function DateField({ label, value, onChange, minimum, mode = 'date' }: Props) {
  const [short, long] = formats[mode];
  const { colors } = useTheme();
  const open = () =>
    DateTimePickerAndroid.open({
      value,
      minimumDate: minimum,
      mode,
      is24Hour: true,
      onChange: (event, date) => {
        if (event.type === 'set' && date) onChange(date);
      },
    });

  return (
    <View style={[styles.row, { backgroundColor: colors.fill }]}>
      <Icon
        name={
          mode === 'date'
            ? { ios: 'calendar', android: 'calendar_today' }
            : { ios: 'clock', android: 'schedule' }
        }
        size={20}
        color={colors.textMuted}
      />
      <Text variant="callout" tone="muted" style={styles.label}>
        {label}
      </Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker
          value={value}
          minimumDate={minimum}
          mode={mode}
          display="compact"
          accentColor={colors.primary}
          onChange={(_, date) => date && onChange(date)}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${format(value, long)}`}
          onPress={open}
        >
          <Text variant="headline" tone="primary">
            {format(value, short)}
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
