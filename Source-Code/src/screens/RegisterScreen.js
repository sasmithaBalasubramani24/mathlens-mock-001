import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header, Card, TextInput, Button, Icon } from '../components';
import {
  colors,
  spacing,
  typography,
  radius,
  commonStyles,
} from '../theme/theme';
import { validateRegisterForm } from '../utils/validation';
import { useAuth } from '../context/AuthContext';

/**
 * MathLens Registration Screen with name, email, password, and confirm password.
 */
export default function RegisterScreen({
  navigation,
  onRegister,
  onLoginPress,
  onBackPress,
}) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const { isValid, errors: nextErrors } = validateRegisterForm({
      name,
      email,
      password,
      confirmPassword,
    });
    setErrors(nextErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setSubmitError('');
    setLoading(true);
    try {
      if (onRegister) {
        await onRegister({
          name: name.trim(),
          email: email.trim(),
          password,
        });
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
        });
      }
    } catch (err) {
      setSubmitError(
        err?.message || 'Unable to create account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  const handleLogin = () => {
    if (onLoginPress) {
      onLoginPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Login');
    }
  };

  const renderToggle = (visible, onToggle, label) => (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.7}
      style={styles.toggleButton}
      accessibilityRole="button"
      accessibilityLabel={visible ? `Hide ${label}` : `Show ${label}`}
    >
      <Icon
        name={visible ? 'eye-off-outline' : 'eye-outline'}
        size={20}
        color={colors.primaryDark}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Create Account"
        subtitle="Start learning maths step by step"
        badge="MathLens"
        onBackPress={onBackPress || navigation?.goBack ? handleBack : undefined}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            commonStyles.screenContent,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card variant="elevated" style={styles.formCard}>
            <Text style={[typography.h3, styles.cardTitle]}>
              Join MathLens
            </Text>
            <Text style={[typography.bodySmall, styles.cardSubtitle]}>
              Create your student profile to save solutions and track progress.
            </Text>

            {submitError ? (
              <View style={styles.errorBanner}>
                <Text
                  accessibilityRole="alert"
                  style={[typography.bodySmall, styles.errorBannerText]}
                >
                  {submitError}
                </Text>
              </View>
            ) : null}

            <TextInput
              label="Full Name"
              placeholder="Alex Johnson"
              value={name}
              onChangeText={(value) => {
                setName(value);
                clearFieldError('name');
              }}
              error={errors.name}
              autoCapitalize="words"
              textContentType="name"
            />

            <TextInput
              label="Email"
              placeholder="student@example.com"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                clearFieldError('email');
              }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
            />

            <TextInput
              label="Password"
              placeholder="At least 6 characters"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                clearFieldError('password');
                if (errors.confirmPassword && confirmPassword === value) {
                  clearFieldError('confirmPassword');
                }
              }}
              error={errors.password}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="newPassword"
              rightIcon={renderToggle(
                showPassword,
                () => setShowPassword((prev) => !prev),
                'password'
              )}
            />

            <TextInput
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                clearFieldError('confirmPassword');
              }}
              error={errors.confirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="newPassword"
              rightIcon={renderToggle(
                showConfirmPassword,
                () => setShowConfirmPassword((prev) => !prev),
                'confirm password'
              )}
            />

            <Button
              title="Register"
              variant="primary"
              size="lg"
              pill
              fullWidth
              loading={loading}
              onPress={handleSubmit}
              style={styles.submitButton}
            />
          </Card>

          <View style={styles.footerRow}>
            <Text style={typography.bodySmall}>Already have an account? </Text>
            <TouchableOpacity onPress={handleLogin} activeOpacity={0.7}>
              <Text style={[typography.bodySmall, styles.loginLink]}>
                Login
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.screenPadding,
    justifyContent: 'center',
  },
  formCard: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  cardTitle: {
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    marginBottom: spacing.lg,
  },
  errorBanner: {
    backgroundColor: colors.errorSoft,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.sm,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    color: colors.error,
    fontWeight: '600',
  },
  toggleButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLink: {
    color: colors.primary,
    fontWeight: '700',
  },
});
