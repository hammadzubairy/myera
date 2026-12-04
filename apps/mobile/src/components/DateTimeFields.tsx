import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { colors, fonts, radii } from '../theme';

function parseYmd(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return new Date();
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
}

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${mo}-${day}`;
}

function parseHm(value: string): Date {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  const d = new Date();
  if (!m) {
    d.setHours(9, 0, 0, 0);
    return d;
  }
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return d;
}

function toHm(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDisplayDate(ymd: string): string {
  try {
    return parseYmd(ymd).toLocaleDateString(undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return ymd;
  }
}

type CommonProps = {
  label: string;
  containerStyle?: ViewStyle;
};

export function DateField({
  label,
  value,
  onChange,
  containerStyle,
}: CommonProps & { value: string; onChange: (ymd: string) => void }) {
  const [open, setOpen] = useState(false);
  const date = useMemo(() => parseYmd(value || toYmd(new Date())), [value]);

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.wrap, containerStyle]}>
        <Text style={styles.label}>{label}</Text>
        {/* @ts-expect-error web-only input */}
        <input
          type="date"
          value={value || toYmd(new Date())}
          onChange={(e: any) => onChange(e.target.value)}
          style={webInputStyle as any}
          aria-label={label}
        />
      </View>
    );
  }

  function onPick(_e: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') setOpen(false);
    if (selected) onChange(toYmd(selected));
  }

  return (
    <View style={[styles.wrap, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={styles.field}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text style={styles.value}>{formatDisplayDate(value || toYmd(new Date()))}</Text>
      </Pressable>
      {open ? (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
          onChange={onPick}
        />
      ) : null}
      {Platform.OS === 'ios' && open ? (
        <Pressable onPress={() => setOpen(false)} style={styles.done}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function TimeField({
  label,
  value,
  onChange,
  containerStyle,
  optional,
}: CommonProps & {
  value: string;
  onChange: (hm: string) => void;
  optional?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const date = useMemo(() => parseHm(value || '09:00'), [value]);

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.wrap, containerStyle]}>
        <Text style={styles.label}>{label}</Text>
        {/* @ts-expect-error web-only input */}
        <input
          type="time"
          value={value || ''}
          onChange={(e: any) => onChange(e.target.value)}
          style={webInputStyle as any}
          aria-label={label}
        />
        {optional && value ? (
          <Pressable onPress={() => onChange('')} style={styles.clear}>
            <Text style={styles.clearText}>Clear time</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  function onPick(_e: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') setOpen(false);
    if (selected) onChange(toHm(selected));
  }

  return (
    <View style={[styles.wrap, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={styles.field}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text style={[styles.value, !value && styles.placeholder]}>
          {value || (optional ? 'Tap to set time' : '09:00')}
        </Text>
      </Pressable>
      {optional && value ? (
        <Pressable onPress={() => onChange('')} style={styles.clear}>
          <Text style={styles.clearText}>Clear time</Text>
        </Pressable>
      ) : null}
      {open ? (
        <DateTimePicker
          value={date}
          mode="time"
          is24Hour
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onPick}
        />
      ) : null}
      {Platform.OS === 'ios' && open ? (
        <Pressable onPress={() => setOpen(false)} style={styles.done}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const webInputStyle = {
  width: '100%',
  minHeight: 44,
  borderRadius: 12,
  border: `1px solid ${colors.line}`,
  background: colors.card,
  padding: '10px 13px',
  fontSize: 15,
  fontFamily: 'DMSans, sans-serif',
  color: colors.ink,
  boxSizing: 'border-box' as const,
};

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch' },
  label: {
    fontFamily: fonts.sub,
    fontSize: 11,
    color: colors.onBgMuted,
    marginBottom: 6,
  },
  field: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.field,
    paddingHorizontal: 13,
    paddingVertical: 10,
    minHeight: 44,
    width: '100%',
    justifyContent: 'center',
  },
  value: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
  placeholder: { color: colors.muted },
  done: { alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 4 },
  doneText: { fontFamily: fonts.body, fontSize: 15, fontWeight: '600', color: colors.onBg },
  clear: { marginTop: 6 },
  clearText: { fontFamily: fonts.body, fontSize: 13, color: colors.onBgMuted },
});
