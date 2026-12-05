import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useFinance } from '@/context/finance-context';

import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

import { GoogleAuthProvider, signInWithCredential, signInWithPopup, onAuthStateChanged } from 'firebase/auth';

import { auth } from '@/lib/firebase';
import Svg, { Path } from 'react-native-svg';

WebBrowser.maybeCompleteAuthSession();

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
  const [googleError, setGoogleError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const hasNavigated = useRef(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: '1080285885166-10j12iuj7fk1mqm8c8oepna6pkve57eo.apps.googleusercontent.com',
    androidClientId: '1080285885166-2vuhaurogn8bqvqp1hfufcplvskcsa4o.apps.googleusercontent.com',
    selectAccount: true,
  });

  const navigateToDashboard = () => {
    if (hasNavigated.current) return;

    hasNavigated.current = true;
    router.replace('/user/dashboard');
  };

  // Google Login Web dan Android
  const handleGoogleLogin = async () => {
    setGoogleError('');
    setGoogleLoading(true);

    // WEB
    if (Platform.OS === 'web') {
      try {
        const provider = new GoogleAuthProvider();

        provider.setCustomParameters({
          prompt: 'select_account',
        });

        const result = await signInWithPopup(auth, provider);

        if (result.user) {
          navigateToDashboard();
        }
      } catch (error: any) {
        console.error('Google Web Login Error:', error);

        if (error.code === 'auth/popup-closed-by-user') {
          setGoogleError('Login Google dibatalkan.');
        } else {
          setGoogleError(error.message || 'Login Google gagal. Silakan coba kembali.');
        }

        setGoogleLoading(false);
      }

      return;
    }

    // ANDROID
    try {
      const result = await promptAsync();

      if (result.type !== 'success') {
        setGoogleLoading(false);

        if (result.type === 'error') {
          setGoogleError('Login Google gagal. Silakan coba kembali.');
        }
      }
    } catch (error) {
      console.error('Google Android Login Error:', error);
      setGoogleError('Tidak dapat membuka login Google.');
      setGoogleLoading(false);
    }
  };

  // Memeriksa status login Firebase pada Web
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigateToDashboard();
      }
    });

    return unsubscribe;
  }, []);

  // Memproses hasil login Google Android
  useEffect(() => {
    if (Platform.OS === 'web' || response?.type !== 'success') {
      return;
    }

    const handleGoogleResponse = async () => {
      const idToken = response.authentication?.idToken ?? response.params?.id_token;

      if (!idToken) {
        setGoogleError('Token Google tidak ditemukan.');
        setGoogleLoading(false);
        return;
      }

      try {
        const credential = GoogleAuthProvider.credential(idToken);

        await signInWithCredential(auth, credential);

        navigateToDashboard();
      } catch (error: any) {
        console.error('Google Android Authentication Error:', error);

        setGoogleError(error.message || 'Gagal masuk dengan Google. Silakan coba lagi.');

        setGoogleLoading(false);
      }
    };

    void handleGoogleResponse();
  }, [response]);

  // Login NIM dan Kata Sandi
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
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.logo}>
            <Ionicons name="wallet" size={46} color={NAVY} />

            <Text style={styles.logoText}>KasOrmawa</Text>
          </View>

          <View style={styles.form}>
            {/* Input NIM */}
            <View style={styles.field}>
              <Text style={styles.label}>NIM</Text>

              <TextInput
                style={[styles.input, focused === 'nim' && styles.focused, !!nimError && styles.errorBorder]}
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
                  <Ionicons name="alert-circle" size={14} color={RED} /> {nimError}
                </Text>
              )}
            </View>

            {/* Input Kata Sandi */}
            <View style={styles.field}>
              <Text style={styles.label}>Kata Sandi</Text>

              <View style={[styles.passwordBox, focused === 'password' && styles.focused, !!passwordError && styles.errorBorder]}>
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

                <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={12} accessibilityRole="button" accessibilityLabel={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                  <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={23} color={NAVY} />
                </Pressable>
              </View>

              {!!passwordError && (
                <Text style={styles.errorText}>
                  <Ionicons name="alert-circle" size={14} color={RED} /> {passwordError}
                </Text>
              )}
            </View>

            {/* Tombol Masuk */}
            <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]} onPress={handleLogin} accessibilityRole="button">
              <Text style={styles.buttonText}>Masuk</Text>
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />

              <Text style={styles.dividerText}>atau</Text>

              <View style={styles.dividerLine} />
            </View>

            {/* Tombol Google */}
            <Pressable
              style={({ pressed }) => [styles.googleButton, pressed && styles.buttonPressed, ((Platform.OS !== 'web' && !request) || googleLoading) && { opacity: 0.5 }]}
              onPress={handleGoogleLogin}
              disabled={googleLoading || (Platform.OS !== 'web' && !request)}
              accessibilityRole="button"
            >
              <Svg width={20} height={20} viewBox="0 0 24 24">
                <Path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.49c-.28 1.45-1.12 2.68-2.4 3.51v2.93h3.89c2.27-2.09 3.51-5.17 3.51-8.68z" />

                <Path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.93l-3.89-2.93c-1.08.72-2.46 1.15-4.04 1.15-3.11 0-5.74-2.1-6.68-4.92H1.31v3.02A12 12 0 0012 24z" />

                <Path fill="#FBBC05" d="M5.32 14.37A7.2 7.2 0 014.95 12c0-.82.14-1.62.37-2.37V6.61H1.31A12 12 0 000 12c0 1.94.46 3.77 1.31 5.39l4.01-3.02z" />

                <Path fill="#EA4335" d="M12 4.71c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.14 15.24 0 12 0A12 12 0 001.31 6.61l4.01 3.02c.94-2.82 3.57-4.92 6.68-4.92z" />
              </Svg>

              <Text style={styles.googleButtonText}>{googleLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}</Text>
            </Pressable>

            {!!googleError && (
              <Text style={styles.errorText}>
                <Ionicons name="alert-circle" size={14} color={RED} /> {googleError}
              </Text>
            )}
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
  errorBorder: {
    borderColor: RED,
  },
  errorText: {
    color: RED,
    fontSize: 12,
    marginTop: 7,
  },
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
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D8D6D0',
  },
  dividerText: {
    color: '#858A94',
    fontSize: 12,
    marginHorizontal: 12,
  },
  googleButton: {
    minHeight: 42,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DADCE0',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleButtonText: {
    color: '#3C4043',
    fontSize: 13,
    fontWeight: '600',
  },
});
