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
import { validateLoginForm } from '../utils/validation';
import { useAuth } from '../context/AuthContext';

/**
 * MathLens Login Screen with email, password, show/hide toggle, and validation.
 */
export default function LoginScreen({
  navigation,
  onLogin,
  onRegisterPress,
  onBackPress,
}) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const { isValid, errors: nextErrors } = validateLoginForm({
      email,
      password,
    });
    setErrors(nextErrors);
    return isValid;
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
    if (submitError) setSubmitError('');
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setSubmitError('');
    setLoading(true);
    try {
      if (onLogin) {
        await onLogin({ email: email.trim(), password });
      } else {
        await login({ email: email.trim(), password });
      }
    } catch (err) {
      setSubmitError(err?.message || 'Unable to log in. Please try again.');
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

  const handleRegister = () => {
    if (onRegisterPress) {
      onRegisterPress();
    } else if (navigation?.navigate) {
      navigation.navigate('Register');
    }
  };

  const passwordToggle = (
    <TouchableOpacity
      onPress={() => setShowPassword((prev) => !prev)}
      activeOpacity={0.7}
      style={styles.toggleButton}
      accessibilityRole="button"
      accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
    >
      <Icon
        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
        size={20}
        color={colors.primaryDark}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Welcome Back"
        subtitle="Log in to continue learning"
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
              Sign in to your account
            </Text>
            <Text style={[typography.bodySmall, styles.cardSubtitle]}>
              Pick up right where you left off with your math practice.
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
              label="Email"
              placeholder="student@example.com"
              value={email}
              onChangeText={handleEmailChange}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
            />

            <TextInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={handlePasswordChange}
              error={errors.password}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="password"
              rightIcon={passwordToggle}
            />

            <Button
              title="Login"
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
            <Text style={typography.bodySmall}>Don&apos;t have an account? </Text>
            <TouchableOpacity onPress={handleRegister} activeOpacity={0.7}>
              <Text style={[typography.bodySmall, styles.registerLink]}>
                Register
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
  registerLink: {
    color: colors.primary,
    fontWeight: '700',
  },
});
