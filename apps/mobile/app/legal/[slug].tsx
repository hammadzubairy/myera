import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { goBackOr } from '../../src/lib/nav';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconBtn, Screen } from '../../src/components/ui';
import { LEGAL_DOCS, type LegalDoc } from '../../src/lib/legalDocs';
import { colors, fonts } from '../../src/theme';

export default function LegalDocScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const doc: LegalDoc | null = useMemo(() => {
    if (slug === 'privacy' || slug === 'terms') return LEGAL_DOCS[slug];
    return null;
  }, [slug]);

  if (!doc) {
    return (
      <Screen>
        <SafeAreaView style={styles.safe}>
          <View style={styles.top}>
            <IconBtn onPress={() => goBackOr('/(auth)/welcome')}>
              <Text style={styles.back}>‹</Text>
            </IconBtn>
            <Text style={styles.title}>Not found</Text>
            <View style={styles.topSpacer} />
          </View>
          <Text style={styles.body}>This legal page is unavailable.</Text>
          <Pressable onPress={() => goBackOr('/(auth)/welcome')}>
            <Text style={styles.link}>Go back</Text>
          </Pressable>
        </SafeAreaView>
      </Screen>
    );
  }

  return (
    <Screen>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.top}>
          <IconBtn onPress={() => goBackOr('/(auth)/welcome')}>
            <Text style={styles.back}>‹</Text>
          </IconBtn>
          <Text style={styles.title} numberOfLines={1}>
            {doc.title}
          </Text>
          <View style={styles.topSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>{doc.subtitle}</Text>

          {doc.sections.map((section, index) => (
            <View key={`${doc.slug}-${index}`} style={styles.section}>
              {section.heading ? <Text style={styles.heading}>{section.heading}</Text> : null}
              {section.subheading ? <Text style={styles.subheading}>{section.subheading}</Text> : null}
              {section.paragraphs?.map((p, i) => (
                <Text key={`p-${i}`} style={styles.body}>
                  {p}
                </Text>
              ))}
              {section.bullets?.length ? (
                <View style={styles.bullets}>
                  {section.bullets.map((item, i) => (
                    <View key={`b-${i}`} style={styles.bulletRow}>
                      <Text style={styles.bulletMark}>•</Text>
                      <Text style={styles.bulletText}>{item}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ))}

          {doc.slug === 'terms' ? (
            <Pressable onPress={() => router.push('/legal/privacy')} style={styles.crossLink}>
              <Text style={styles.link}>Read Privacy Policy</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => router.push('/legal/terms')} style={styles.crossLink}>
              <Text style={styles.link}>Read Terms of Use</Text>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 16 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    marginTop: 6,
  },
  back: { fontSize: 28, color: colors.pine, lineHeight: 30, marginTop: -2 },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.onBg,
  },
  topSpacer: { width: 36, height: 36 },
  scroll: { paddingBottom: 40, paddingTop: 4 },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.onBgMuted,
    marginBottom: 18,
  },
  section: { marginBottom: 14 },
  heading: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.onBg,
    marginBottom: 6,
    marginTop: 4,
  },
  subheading: {
    fontFamily: fonts.sub,
    fontSize: 14,
    color: colors.onBg,
    marginBottom: 4,
    marginTop: 2,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.onBg,
    marginBottom: 8,
    opacity: 0.92,
  },
  bullets: { gap: 6, marginBottom: 6, paddingLeft: 2 },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bulletMark: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.beige,
    width: 12,
  },
  bulletText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.onBg,
    opacity: 0.92,
  },
  crossLink: { marginTop: 8, marginBottom: 12 },
  link: {
    fontFamily: fonts.sub,
    fontSize: 14,
    color: colors.beige,
    textDecorationLine: 'underline',
  },
});
