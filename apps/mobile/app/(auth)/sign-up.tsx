import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { goBackOr } from '../../src/lib/nav';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Field, IconBtn, Muted, Screen, Title } from '../../src/components/ui';
import { KeyboardFormScroll } from '../../src/components/KeyboardFormScroll';
import { colors } from '../../src/theme';
import { api } from '../../src/lib/api';
import { supabase } from '../../src/lib/supabase';
import { friendlyAuthMessage } from '../../src/lib/authErrors';
import { notify } from '../../src/lib/notify';
import {
  PRIVACY_URL,
  PRIVACY_VERSION,
  TERMS_URL,
  TERMS_VERSION,
} from '../../src/lib/legalVersions';

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    if (!ageConfirmed) {
      notify('Confirm eligibility', 'You must be 18 or older and live in the United States.');
      return;
    }
    try {
      setLoading(true);
      try {
        await api.prepareSignup(email.trim());
      } catch (prepErr) {
        console.warn('[signup] prepare', prepErr);
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      if (!data.session) {
        notify(
          'Check your email',
          'Confirm your email if required, then sign in to finish setup.'
        );
        router.replace('/(auth)/sign-in');
        return;
      }
      try {
        await api.acceptLegal({
          terms_version: TERMS_VERSION,
          privacy_version: PRIVACY_VERSION,
        });
      } catch (legalErr) {
        console.warn('[signup] accept-legal', legalErr);
      }
      router.replace('/onboarding/profile');
    } catch (e: any) {
      notify('Sign up failed', friendlyAuthMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <SafeAreaView style={styles.safe}>
        <KeyboardFormScroll contentContainerStyle={styles.scroll}>
          <View style={styles.top}>
            <IconBtn onPress={() => goBackOr('/(auth)/welcome')}>
              <Text style={styles.back}>‹</Text>
            </IconBtn>
            <Title style={styles.title}>Create account</Title>
            <View style={styles.topSpacer} />
          </View>
          <Muted style={styles.subtitle}>Step 1 of 3 — then a short health notice and your profile.</Muted>
          <View style={styles.form}>
            <Field
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
            <Field
              label="Password"
              secureToggle
              value={password}
              onChangeText={setPassword}
            />
            <Pressable
              style={styles.checkRow}
              onPress={() => setAgeConfirmed((v) => !v)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ageConfirmed }}
            >
              <View style={[styles.checkbox, ageConfirmed && styles.checkboxOn]}>
                {ageConfirmed ? <Text style={styles.checkMark}>✓</Text> : null}
              </View>
              <Text style={styles.checkLabel}>
                I am 18 or older and live in the United States
              </Text>
            </Pressable>
            <Btn title="Continue" onPress={onSubmit} loading={loading} />
            <Text style={styles.legal}>
              By creating an account, you agree to our{' '}
              <Text style={styles.legalLink} onPress={() => Linking.openURL(TERMS_URL)}>
                Terms
              </Text>{' '}
              and{' '}
              <Text style={styles.legalLink} onPress={() => Linking.openURL(PRIVACY_URL)}>
                Privacy Policy
              </Text>
              .
            </Text>
            <Pressable onPress={() => router.push('/(auth)/sign-in')}>
              <Muted style={{ textAlign: 'center' }}>
                Already have an account? <Text style={styles.link}>Sign in</Text>
              </Muted>
            </Pressable>
          </View>
        </KeyboardFormScroll>
      </SafeAreaView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 16 },
  scroll: { paddingBottom: 32 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    marginTop: 6,
  },
  back: { fontSize: 28, color: colors.pine, lineHeight: 30, marginTop: -2 },
  title: { flex: 1, textAlign: 'center' },
  topSpacer: { width: 36, height: 36 },
  subtitle: { marginBottom: 20 },
  form: { gap: 14 },
  link: { color: colors.onBg, fontWeight: '700' },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 2 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.pine,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxOn: { backgroundColor: colors.pine },
  checkMark: { color: '#fff', fontSize: 14, fontWeight: '700', lineHeight: 16 },
  checkLabel: {
    flex: 1,
    color: colors.onBg,
    fontSize: 14,
    lineHeight: 20,
  },
  legal: {
    textAlign: 'center',
    color: colors.onBgMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  legalLink: {
    color: colors.onBg,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
