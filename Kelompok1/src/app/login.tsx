import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useFinance } from '@/context/finance-context';

const NAVY = '#0B1B3F';
const BLUE = '#E6E4DF';
const RED = '#F70005';

const roleRoutes = {
  admin: '/admin',
  user: '/user/dashboard',
} as const;

export default function LoginScreen() {
  const { authenticate } = useFinance();
  const [nim, setNim] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState('');
  const [nimError, setNimError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleLogin = () => {
    const normalizedNim = nim.trim();
    setNimError('');
    setPasswordError('');

    let isValid = true;
    if (!normalizedNim) {
      setNimError('NIM wajib diisi.');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Kata sandi wajib diisi.');
      isValid = false;
    }

    if (!isValid) return;

    const role = authenticate(normalizedNim, password);
    if (!role) {
      setPasswordError('NIM atau kata sandi tidak sesuai.');
      return;
    }

    router.replace(roleRoutes[role]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* <StatusBar barStyle="dark-content" backgroundColor="#F5F4F1" /> */}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logo}>
            <Ionicons name="wallet" size={46} color={NAVY} />
            <Text style={styles.logoText}>KasOrmawa</Text>
          </View>

          <View style={styles.form}>
            {/* Input NIM */}
            <View style={styles.field}>
              <Text style={styles.label}>NIM</Text>

              <TextInput
                style={[
                  styles.input,
                  focused === 'nim' && styles.focused,
                  !!nimError && styles.errorBorder,
                ]}
                placeholder="Masukkan NIM"
                placeholderTextColor="#858A94"
                value={nim}
                onChangeText={(value) => {
                  setNim(value.toUpperCase());
                  setNimError('');
                }}
                onFocus={() => setFocused('nim')}
                onBlur={() => setFocused('')}
                keyboardType="default"
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
              />

              {!!nimError && (
                <Text style={styles.errorText}>
                  <Ionicons name="alert-circle" size={14} color={RED} />{' '}
                  {nimError}
                </Text>
              )}
            </View>

            {/* Input Kata Sandi */}
            <View style={styles.field}>
              <Text style={styles.label}>Kata Sandi</Text>

              <View
                style={[
                  styles.passwordBox,
                  focused === 'password' && styles.focused,
                  !!passwordError && styles.errorBorder,
                ]}
              >
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Masukkan Kata Sandi"
                  placeholderTextColor="#858A94"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setPasswordError('');
                  }}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused('')}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                >
                  <Ionicons
                    name={
                      showPassword ? 'eye-outline' : 'eye-off-outline'
                    }
                    size={23}
                    color={NAVY}
                  />
                </Pressable>
              </View>

              {!!passwordError && (
                <Text style={styles.errorText}>
                  <Ionicons name="alert-circle" size={14} color={RED} />{' '}
                  {passwordError}
                </Text>
              )}
            </View>

            {/* Tombol Masuk */}
            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleLogin}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>Masuk</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F4F1',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: '9%',
    paddingVertical: 35,
  },
  logo: {
    alignItems: 'center',
    marginBottom: 54,
  },
  logoText: {
    color: NAVY,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 8,
    letterSpacing: 0.5,
  },
  form: {
    width: '100%',
  },
  field: {
    marginBottom: 20,
  },
  label: {
    color: NAVY,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E0DED8',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    color: NAVY,
    backgroundColor: BLUE,
  },
  passwordBox: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#E0DED8',
    borderRadius: 8,
    paddingLeft: 12,
    paddingRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BLUE,
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    height: 40,
    paddingRight: 12,
    fontSize: 13,
    color: NAVY,
  },
  focused: {
    borderColor: NAVY,
    borderWidth: 2.5,
  },
  errorBorder: { borderColor: RED },
  errorText: { color: RED, fontSize: 12, marginTop: 7 },
  button: {
    minHeight: 42,
    backgroundColor: NAVY,
    borderWidth: 1,
    borderColor: NAVY,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    borderRadius: 8,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
