import React from 'react';
import { TextInput, Text, View, StyleSheet, TextInputProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { BorderRadius, FontSize, Spacing } from '@/constants/Colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: any;
}

export function Input({ label, error, containerStyle, style, ...props }: InputProps) {
  const { colors } = useTheme();
  const { isRTL } = useLanguage();

  return (
    <View style={containerStyle}>
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: colors.text,
              textAlign: isRTL ? 'right' : 'left',
              marginBottom: Spacing.xs,
            },
          ]}
        >
          {label}
        </Text>
      )}
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.error : colors.border,
            color: colors.text,
            textAlign: isRTL ? 'right' : 'left',
          },
          style,
        ]}
        placeholderTextColor={colors.textLight}
        value={props.value ?? ''}
        {...props}
      />
      {error && (
        <Text
          style={[
            styles.error,
            {
              color: colors.error,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    minHeight: 44,
  },
  error: {
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
});