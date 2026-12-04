import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn } from './ui';
import {
  type DialogPayload,
  type DialogButton,
  registerDialogPresenter,
} from '../lib/notify';
import { colors, fonts } from '../theme';

/**
 * Root-mounted branded alert/confirm host. Driven by notify() / confirmAsync().
 */
export function AppDialogHost() {
  const [queue, setQueue] = useState<DialogPayload[]>([]);
  const current = queue[0] ?? null;

  useEffect(() => {
    return registerDialogPresenter((payload) => {
      setQueue((q) => [...q, payload]);
    });
  }, []);

  function dismiss() {
    setQueue((q) => q.slice(1));
  }

  function press(btn: DialogButton) {
    dismiss();
    btn.onPress?.();
  }

  return (
    <Modal
      visible={!!current}
      transparent
      animationType="fade"
      onRequestClose={() => {
        const cancel = current?.buttons.find((b) => b.role === 'cancel');
        if (cancel) press(cancel);
        else {
          current?.buttons[current.buttons.length - 1]?.onPress?.();
          dismiss();
        }
      }}
    >
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title}>{current?.title}</Text>
          {current?.message ? <Text style={styles.body}>{current.message}</Text> : null}
          <View style={styles.actions}>
            {(current?.buttons ?? []).map((btn, i) =>
              btn.role === 'destructive' ? (
                <Pressable
                  key={`${btn.label}-${i}`}
                  onPress={() => press(btn)}
                  style={styles.destructiveBtn}
                  accessibilityRole="button"
                  accessibilityLabel={btn.label}
                >
                  <Text style={styles.destructiveText}>{btn.label}</Text>
                </Pressable>
              ) : (
                <Btn
                  key={`${btn.label}-${i}`}
                  title={btn.label}
                  variant={btn.role === 'cancel' ? 'ghost' : 'primary'}
                  onPress={() => press(btn)}
                  style={styles.btn}
                />
              )
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6,28,33,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.background,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.onBgLine,
    padding: 24,
    alignItems: 'stretch',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.onBg,
    textAlign: 'center',
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.onBgMuted,
    textAlign: 'center',
    marginTop: 10,
  },
  actions: { marginTop: 8, gap: 0 },
  btn: { marginTop: 12, alignSelf: 'stretch', width: '100%' },
  destructiveBtn: {
    marginTop: 12,
    alignSelf: 'stretch',
    width: '100%',
    minHeight: 46,
    borderRadius: 999,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  /** Cream/off-white on black — high contrast for destructive actions */
  destructiveText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
    color: colors.beige,
  },
});
