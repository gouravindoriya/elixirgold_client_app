import { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { siteConfig } from '@/config/site-config';
import { AccentColors, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';

type AuthMode = 'login' | 'register';

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'url';
  secureTextEntry?: boolean;
  multiline?: boolean;
};

function AuthField({
  label,
  value,
  onChangeText,
  placeholder,
  autoCapitalize = 'none',
  keyboardType = 'default',
  secureTextEntry = false,
  multiline = false,
}: FieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <ThemedText type="smallBold" style={styles.fieldLabel}>
        {label}
      </ThemedText>
      <TextInput
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#707680"
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        textAlignVertical={multiline ? 'top' : 'center'}
        value={value}
        onChangeText={onChangeText}
        style={[styles.input, multiline && styles.textArea]}
      />
    </View>
  );
}

export default function AuthScreen() {
  const { signIn, signUp, isSubmitting } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<AuthMode>('login');

  const [loginValues, setLoginValues] = useState({
    email: '',
    password: '',
  });

  const [registerValues, setRegisterValues] = useState({
    name: '',
    storeName: '',
    contactNumber: '',
    storeAddress: '',
    email: '',
    password: '',
  });

  const title = useMemo(
    () => (mode === 'login' ? 'Welcome back' : 'Create your account'),
    [mode]
  );



  const handleLogin = async () => {
    setError(null);

    const email = loginValues.email.trim();
    const password = loginValues.password;

    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    try {
      await signIn({ email, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const handleRegister = async () => {
    setError(null);

    const payload = {
      name: registerValues.name.trim(),
      storeName: registerValues.storeName.trim(),
      contactNumber: registerValues.contactNumber.trim(),
      storeAddress: registerValues.storeAddress.trim(),
      email: registerValues.email.trim(),
      password: registerValues.password,
    };

    if (!payload.name || !payload.storeName || !payload.contactNumber || !payload.storeAddress || !payload.email || !payload.password) {
      setError('All registration fields are required.');
      return;
    }

    if (payload.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      await signUp(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <View style={styles.brandRow}>
              <View style={styles.brandPill}>
                <ThemedText type="smallBold" style={styles.brandPillText}>
                  {siteConfig.name}
                </ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                Secure sign in
              </ThemedText>
            </View>

            <ThemedText type="title" style={styles.title}>
              {title}
            </ThemedText>
           

            <View style={styles.modeSwitch}>
              <Pressable
                onPress={() => setMode('login')}
                style={({ pressed }) => [
                  styles.modeButton,
                  mode === 'login' && styles.modeButtonActive,
                  pressed && styles.modeButtonPressed,
                ]}>
                <ThemedText type="smallBold" style={mode === 'login' ? styles.modeTextActive : styles.modeText}>
                  Login
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => setMode('register')}
                style={({ pressed }) => [
                  styles.modeButton,
                  mode === 'register' && styles.modeButtonActive,
                  pressed && styles.modeButtonPressed,
                ]}>
                <ThemedText type="smallBold" style={mode === 'register' ? styles.modeTextActive : styles.modeText}>
                  Register
                </ThemedText>
              </Pressable>
            </View>

            {mode === 'login' ? (
              <View style={styles.form}>
                <AuthField
                  label="Email"
                  value={loginValues.email}
                  onChangeText={(email) => setLoginValues((current) => ({ ...current, email }))}
                  placeholder="owner@store.com"
                  keyboardType="email-address"
                />
                <AuthField
                  label="Password"
                  value={loginValues.password}
                  onChangeText={(password) => setLoginValues((current) => ({ ...current, password }))}
                  placeholder="Enter your password"
                  secureTextEntry
                />

                <Pressable
                  onPress={handleLogin}
                  disabled={isSubmitting}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && !isSubmitting && styles.primaryButtonPressed,
                    isSubmitting && styles.primaryButtonDisabled,
                  ]}>
                  {isSubmitting ? (
                    <ActivityIndicator color="#0a0a0a" />
                  ) : (
                    <ThemedText type="smallBold" style={styles.primaryButtonText}>
                      Sign in
                    </ThemedText>
                  )}
                </Pressable>
              </View>
            ) : (
              <View style={styles.form}>
                <AuthField
                  label="Owner name"
                  value={registerValues.name}
                  onChangeText={(name) => setRegisterValues((current) => ({ ...current, name }))}
                  placeholder="Your full name"
                  autoCapitalize="words"
                />
                <AuthField
                  label="Store name"
                  value={registerValues.storeName}
                  onChangeText={(storeName) => setRegisterValues((current) => ({ ...current, storeName }))}
                  placeholder="Your store name"
                  autoCapitalize="words"
                />
                <AuthField
                  label="Contact number"
                  value={registerValues.contactNumber}
                  onChangeText={(contactNumber) =>
                    setRegisterValues((current) => ({ ...current, contactNumber }))
                  }
                  placeholder="10-digit mobile number"
                  keyboardType="phone-pad"
                />
                <AuthField
                  label="Store address"
                  value={registerValues.storeAddress}
                  onChangeText={(storeAddress) =>
                    setRegisterValues((current) => ({ ...current, storeAddress }))
                  }
                  placeholder="Store location"
                  multiline
                />
                <AuthField
                  label="Email"
                  value={registerValues.email}
                  onChangeText={(email) => setRegisterValues((current) => ({ ...current, email }))}
                  placeholder="owner@store.com"
                  keyboardType="email-address"
                />
                <AuthField
                  label="Password"
                  value={registerValues.password}
                  onChangeText={(password) =>
                    setRegisterValues((current) => ({ ...current, password }))
                  }
                  placeholder="Create a password"
                  secureTextEntry
                />

                <Pressable
                  onPress={handleRegister}
                  disabled={isSubmitting}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    pressed && !isSubmitting && styles.primaryButtonPressed,
                    isSubmitting && styles.primaryButtonDisabled,
                  ]}>
                  {isSubmitting ? (
                    <ActivityIndicator color="#0a0a0a" />
                  ) : (
                    <ThemedText type="smallBold" style={styles.primaryButtonText}>
                      Create account
                    </ThemedText>
                  )}
                </Pressable>
              </View>
            )}

            {error ? (
              <View style={styles.errorBox}>
                <ThemedText type="smallBold" style={styles.errorTitle}>
                  Something went wrong
                </ThemedText>
                <ThemedText type="small" style={styles.errorMessage}>
                  {error}
                </ThemedText>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'stretch',
    backgroundColor: '#000000',
  },
  keyboardAvoidingView: {
    flex: 1,
    width: '100%',
    alignSelf: 'stretch',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(242, 215, 146, 0.22)',
    backgroundColor: 'rgba(12, 12, 12, 0.94)',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    gap: Spacing.three,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  brandPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 999,
    backgroundColor: 'rgba(242, 215, 146, 0.12)',
  },
  brandPillText: {
    color: AccentColors.gold,
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 40,
    lineHeight: 44,
    color: '#ffffff',
  },
  
  modeSwitch: {
    flexDirection: 'row',
    gap: Spacing.two,
    backgroundColor: '#171717',
    padding: Spacing.one,
    borderRadius: 18,
  },
  modeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: 14,
  },
  modeButtonActive: {
    backgroundColor: AccentColors.gold,
  },
  modeButtonPressed: {
    opacity: 0.8,
  },
  modeText: {
    color: '#a8abb2',
  },
  modeTextActive: {
    color: '#111111',
  },
  form: {
    gap: Spacing.two,
  },
  fieldGroup: {
    gap: Spacing.one,
  },
  fieldLabel: {
    color: '#f5f5f5',
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2f2f2f',
    backgroundColor: '#111111',
    color: '#ffffff',
    paddingHorizontal: Spacing.three,
    paddingVertical: Platform.OS === 'ios' ? Spacing.three : Spacing.two,
    fontSize: 16,
  },
  textArea: {
    minHeight: 96,
    paddingTop: Spacing.three,
  },
  primaryButton: {
    marginTop: Spacing.one,
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AccentColors.gold,
  },
  primaryButtonPressed: {
    opacity: 0.85,
  },
  primaryButtonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: '#111111',
  },
  errorBox: {
    marginTop: Spacing.two,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 112, 112, 0.28)',
    backgroundColor: 'rgba(255, 112, 112, 0.08)',
    padding: Spacing.three,
    gap: Spacing.one,
  },
  errorTitle: {
    color: '#ffb0b0',
  },
  errorMessage: {
    color: '#ffd7d7',
  },
  glowOne: {
    position: 'absolute',
    top: -120,
    left: -100,
    width: 260,
    height: 260,
    borderRadius: 260,
    backgroundColor: 'rgba(242, 215, 146, 0.08)',
  },
  glowTwo: {
    position: 'absolute',
    right: -80,
    bottom: 40,
    width: 220,
    height: 220,
    borderRadius: 220,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
});