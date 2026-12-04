import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

/** Shown when a tab/screen failed to load data. */
export function LoadRetry({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onRetry}
        style={styles.hit}
        accessibilityRole="button"
        accessibilityLabel="Retry loading"
      >
        <Text style={styles.text}>Couldn’t load — tap to retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    minHeight: 160,
  },
  hit: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.onBgMuted,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
