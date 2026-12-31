import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput as RNTextInput,
  StyleSheet,
} from 'react-native';
import {
  colors,
  commonStyles,
  spacing,
  typography,
  radius,
} from '../theme/theme';

/**
 * Reusable themed text input with label, focus state, icons, and error/helper text.
 */
export default function TextInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  leftIcon = null,
  rightIcon = null,
  disabled = false,
  multiline = false,
  containerStyle,
  inputStyle,
  onFocus,
  onBlur,
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = (e) => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={[typography.label, styles.label]}>{label}</Text>
      ) : null}

      <View
        style={[
          commonStyles.input,
          styles.inputWrapper,
          isFocused && commonStyles.inputFocused,
          error && commonStyles.inputError,
          disabled && styles.disabled,
          multiline && styles.multilineWrapper,
        ]}
      >
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}

        <RNTextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          editable={!disabled}
          multiline={multiline}
          accessibilityLabel={props.accessibilityLabel || label}
          accessibilityHint={error || helperText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            multiline && styles.multilineInput,
            inputStyle,
          ]}
          {...props}
        />

        {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
      </View>

      {error ? (
        <Text
          accessibilityRole="alert"
          style={[typography.caption, styles.errorText]}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[typography.caption, styles.helperText]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    marginBottom: spacing.xs + 2,
    marginLeft: spacing.xxs,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 0,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    borderRadius: radius.md,
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
    minHeight: 100,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: 16,
  },
  multilineInput: {
    textAlignVertical: 'top',
    paddingVertical: spacing.xs,
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  rightIcon: {
    marginLeft: spacing.sm,
  },
  disabled: {
    backgroundColor: colors.surfaceAlt,
    opacity: 0.7,
  },
  errorText: {
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: spacing.xxs,
  },
  helperText: {
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginLeft: spacing.xxs,
  },
});
