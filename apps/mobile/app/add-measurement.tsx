import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { goBackOr } from '../src/lib/nav';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DateField } from '../src/components/DateTimeFields';
import { Btn, Chip, Field, IconBtn, Muted, Screen, Title } from '../src/components/ui';
import { api } from '../src/lib/api';
import { notify } from '../src/lib/notify';
import { colors } from '../src/theme';

const ZONES = ['Chest', 'Hips', 'Waist', 'Arms'] as const;
type Zone = (typeof ZONES)[number];
type Pick = Zone | 'Other';

export default function AddMeasurementScreen() {
  const [types, setTypes] = useState<any[]>([]);
  const [pick, setPick] = useState<Pick>('Waist');
  const [customLabel, setCustomLabel] = useState('');
  const [value, setValue] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .getMeasurementTypes()
      .then(({ types: t }) => setTypes(t || []))
      .catch(console.warn);
  }, []);

  async function save() {
    const value_in = Number(value);
    if (!value_in) return notify('Value', 'Enter measurement in inches.');
    const label =
      pick === 'Other' ? customLabel.trim() : pick;
    if (!label) {
      return notify('Measurement', 'Enter a name for this measurement.');
    }
    // Other must not collide with the four fixed zones
    if (pick === 'Other') {
      const clash = ZONES.some((z) => z.toLowerCase() === label.toLowerCase());
      if (clash) {
        return notify(
          'Use a chip',
          `${label} is a built-in category — pick it from the chips above.`
        );
      }
    }
    try {
      setLoading(true);
      const needle = label.toLowerCase();
      const existing = types.find((t) => {
        const k = String(t.key || '').toLowerCase();
        const l = String(t.label || '').trim().toLowerCase();
        return k === needle || l === needle;
      });
      let tid = existing?.id as string | undefined;
      if (!tid) {
        const created = await api.createMeasurementType({ label });
        tid = created.type.id;
      }
      await api.createMeasurementLog({ type_id: tid!, value_in, logged_on: date });
      goBackOr('/(tabs)/progress');
    } catch (e: any) {
      notify('Could not save', e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen tab="progress">
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <IconBtn onPress={() => goBackOr('/(tabs)/progress')}>
            <Text style={styles.back}>‹</Text>
          </IconBtn>
          <Title>Add measurement</Title>
          <View style={{ width: 36 }} />
        </View>
        <Muted style={{ marginBottom: 12 }}>
          Chest, hips, waist, and arms — or add your own under Other.
        </Muted>
        <View style={styles.chips}>
          {ZONES.map((z) => (
            <Chip
              key={z}
              label={z}
              selected={pick === z}
              onPress={() => {
                setPick(z);
                setCustomLabel('');
              }}
            />
          ))}
          <Chip
            label="Other"
            selected={pick === 'Other'}
            onPress={() => setPick('Other')}
          />
        </View>
        <View style={{ gap: 12, marginTop: 12 }}>
          {pick === 'Other' && (
            <Field
              label="Custom name"
              value={customLabel}
              onChangeText={setCustomLabel}
              placeholder="e.g. neck, thighs, calves"
              autoCapitalize="words"
            />
          )}
          <Field
            label="Value (in)"
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
          />
          <DateField label="Date" value={date} onChange={setDate} />
          <Btn title="Save" onPress={save} loading={loading} />
        </View>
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
    marginBottom: 12,
    marginTop: 6,
  },
  back: { fontSize: 28, color: colors.pine, lineHeight: 30, marginTop: -2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
