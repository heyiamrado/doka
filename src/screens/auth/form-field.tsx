import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import type { TextInputProps } from 'react-native';

import { TextField, type IconName } from '@/ui';

type Props<T extends FieldValues> = TextInputProps & {
  icon?: IconName;
  hint?: string;
  control: Control<T>;
  name: Path<T>;
  label: string;
};

export function FormField<T extends FieldValues>({ control, name, label, onBlur, ...props }: Props<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          label={label}
          value={field.value}
          error={fieldState.error?.message}
          {...props}
          onChangeText={field.onChange}
          onBlur={(event) => {
            field.onBlur();
            onBlur?.(event);
          }}
        />
      )}
    />
  );
}
