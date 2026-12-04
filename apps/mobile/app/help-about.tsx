import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { goBackOr } from '../src/lib/nav';
import { Card, IconBtn, Screen, Title } from '../src/components/ui';
import {
  OPERATOR_LEGAL_NAME,
  PRIVACY_URL,
  SUPPORT_EMAIL,
  TERMS_URL,
} from '../src/lib/legalVersions';
import { colors, fonts } from '../src/theme';

const DISCLAIMER =
  'My Era Rx is a personal tracking tool. It is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. Always consult your healthcare provider. If this is an emergency, call 911.';

export default function HelpAboutScreen() {
  const version =
    Constants.expoConfig?.version ||
    Constants.nativeAppVersion ||
    '1.0.0';

  return (
    <Screen>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.top}>
          <IconBtn onPress={() => goBackOr('/(tabs)/me')}>
            <Text style={styles.back}>‹</Text>
          </IconBtn>
          <Title style={styles.title}>Help & About</Title>
          <View style={styles.spacer} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Card style={styles.card}>
            <Text style={styles.label}>App</Text>
            <Text style={styles.value}>My Era Rx</Text>
            <Text style={styles.meta}>Version {version}</Text>
            <Text style={styles.meta}>Operated by {OPERATOR_LEGAL_NAME}</Text>
          </Card>

          <Card style={styles.card}>
            <Text style={styles.label}>Support</Text>
            <Pressable
              onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
              accessibilityRole="link"
              accessibilityLabel={`Email ${SUPPORT_EMAIL}`}
            >
              <Text style={styles.link}>{SUPPORT_EMAIL}</Text>
            </Pressable>
            <Text style={styles.hint}>Tap to email our team.</Text>
          </Card>

          <Card style={styles.card}>
            <Text style={styles.label}>Important</Text>
            <Text style={styles.body}>{DISCLAIMER}</Text>
          </Card>

          <Card style={[styles.card, { paddingVertical: 4, paddingHorizontal: 14 }]}>
            <Row label="Privacy Policy" onPress={() => Linking.openURL(PRIVACY_URL)} />
            <Row label="Terms of Use" onPress={() => Linking.openURL(TERMS_URL)} />
            <Row
              label="Community Guidelines"
              onPress={() => Linking.openURL(TERMS_URL)}
              last
            />
          </Card>

          <Card style={styles.card}>
            <Text style={styles.label}>Food data</Text>
            <Text style={styles.body}>
              Nutrition search may include data from Open Food Facts (ODbL) and, when configured,
              USDA FoodData Central. Values are estimates — verify labels when accuracy matters.
            </Text>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </Screen>
  );
}

function Row({
  label,
  onPress,
  last,
}: {
  label: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      style={[styles.row, last && styles.rowLast]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.chev}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 16 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 4,
  },
  back: { fontSize: 28, color: colors.pine, lineHeight: 30, marginTop: -2 },
  title: { flex: 1, textAlign: 'center' },
  spacer: { width: 36, height: 36 },
  scroll: { paddingBottom: 40, gap: 12 },
  card: { padding: 16 },
  label: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  value: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
    marginTop: 4,
  },
  link: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.pine,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    marginTop: 6,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  rowLast: { borderBottomWidth: 0 },
  rowLabel: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  chev: {
    fontSize: 22,
    color: colors.muted,
    marginTop: -2,
  },
});
