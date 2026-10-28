import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';

/**
 * 라벨 + 입력칸 묶음
 * 사용: <FormField label="이름" required>...</FormField>
 */
type Props = {
  label: string;
  required?: boolean;
  children: ReactNode;
};

export function FormField({ label, required, children }: Props) {
  return (
    <View style={styles.field}>
      <Text variant="bold20">
        {label}
        {required ? (
          <Text variant="bold20" color={colors.red.normal}>
            {' *'}
          </Text>
        ) : null}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 12,
  },
});
