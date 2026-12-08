import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { palette } from '../constants/palette';

const MONO = Platform.OS === 'ios' ? 'Menlo' : 'monospace';

export function Page({ children }: { children: ReactNode }) {
  return <View style={styles.page}>{children}</View>;
}

export function Heading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.heading}>
      {!!eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
      <Text style={styles.title}>{title}</Text>
      {!!subtitle && <Text style={styles.subtitle}>// {subtitle}</Text>}
    </View>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={palette.muted}
      {...props}
      style={[styles.field, props.style]}
    />
  );
}

export function PrimaryButton({
  title,
  onPress,
  secondary = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondaryButton,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <Card style={styles.emptyCard}>
      <Text style={styles.empty}>/* {children} */</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: palette.background,
  },
  heading: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
  },
  eyebrow: {
    color: palette.pink,
    fontSize: 10,
    fontWeight: '900',
    fontFamily: MONO,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    color: palette.text,
    fontSize: 25,
    fontWeight: '900',
    fontFamily: MONO,
    marginTop: 6,
  },
  subtitle: {
    color: palette.green,
    fontSize: 12,
    fontFamily: MONO,
    marginTop: 5,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: 12,
  },
  field: {
    backgroundColor: palette.background,
    color: palette.text,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 13,
    marginBottom: 12,
    fontSize: 13,
  },
  button: {
    backgroundColor: palette.pink,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: palette.background,
    fontWeight: '900',
    fontFamily: MONO,
    fontSize: 13,
  },
  secondaryButton: {
    backgroundColor: palette.purpleLight,
    borderWidth: 1,
    borderColor: palette.purple,
  },
  secondaryText: {
    color: palette.purple,
  },
  label: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: '800',
    fontFamily: MONO,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 3,
  },
  emptyCard: {
    borderStyle: 'dashed',
  },
  empty: {
    color: palette.muted,
    fontFamily: MONO,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
});
