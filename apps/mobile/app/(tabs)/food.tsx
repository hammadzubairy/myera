import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { MealType } from '@myera/shared';
import { Screen } from '../../src/components/ui';
import { LoadRetry } from '../../src/components/LoadRetry';
import { CalorieRing } from '../../src/components/CalorieRing';
import { api } from '../../src/lib/api';
import { confirmAsync, notify } from '../../src/lib/notify';
import { decodeHtmlEntities } from '../../src/lib/text';
import { invalidateTab, runTabFocusLoad } from '../../src/lib/tabFocus';
import { fluidEase } from '../../src/components/motion';
import { colors, fonts } from '../../src/theme';

const MEALS: { key: MealType; label: string }[] = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snack', label: 'Snacks' },
];

export default function FoodScreen() {
  const [day, setDay] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [editServings, setEditServings] = useState(1);
  const [savingEdit, setSavingEdit] = useState(false);
  const date = new Date().toISOString().slice(0, 10);
  const dayRef = useRef(day);
  dayRef.current = day;

  const load = useCallback(async () => {
    try {
      setLoadError(false);
      const r = await api.getFoodDay(date);
      setDay(r.day);
    } catch (e) {
      console.warn(e);
      setLoadError(true);
    }
  }, [date]);

  useFocusEffect(
    useCallback(() => {
      return runTabFocusLoad('food', !!dayRef.current, load, { force: !dayRef.current });
    }, [load])
  );

  const goal = day?.calorie_goal_kcal ?? 1600;
  const eaten = day?.calories_eaten ?? 0;
  const left = Math.max(0, goal - eaten);
  const pct = goal > 0 ? Math.min(1, Math.max(0, eaten / goal)) : 0;
  const logs: any[] = day?.logs || [];

  const proteinGoal = 110;
  const carbsGoal = 150;
  const fatGoal = 55;
  const protein = day?.protein_g ?? 0;
  const carbs = day?.carbs_g ?? 0;
  const fat = day?.fat_g ?? 0;

  async function removeLog(id: string) {
    try {
      await api.deleteFoodLog(id);
      invalidateTab('food');
      invalidateTab('today');
      await load();
    } catch (e: any) {
      notify('Could not remove', e.message || String(e));
    }
  }

  async function confirmRemove(id: string, name: string) {
    const ok = await confirmAsync('Remove food', `Remove ${name}?`, 'Remove', true);
    if (ok) removeLog(id);
  }

  function openAdd(meal: MealType) {
    router.push({
      pathname: '/food-search',
      params: { meal, date },
    });
  }

  function openEdit(item: any) {
    setEditItem(item);
    setEditServings(Number(item.servings) || 1);
  }

  async function saveEdit() {
    if (!editItem) return;
    const qty = Math.max(0.5, editServings);
    const per = Number(editItem.servings) || 1;
    const scale = qty / per;
    try {
      setSavingEdit(true);
      await api.updateFoodLog(editItem.id, {
        servings: qty,
        calories: Math.round(Number(editItem.calories) * scale),
        protein_g: Math.round(Number(editItem.protein_g || 0) * scale * 10) / 10,
        carbs_g: Math.round(Number(editItem.carbs_g || 0) * scale * 10) / 10,
        fat_g: Math.round(Number(editItem.fat_g || 0) * scale * 10) / 10,
      });
      invalidateTab('food');
      invalidateTab('today');
      setEditItem(null);
      await load();
    } catch (e: any) {
      notify('Could not update', e.message || String(e));
    } finally {
      setSavingEdit(false);
    }
  }

  if (loadError && !day) {
    return (
      <Screen style={{ backgroundColor: colors.todayBg }}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <LoadRetry onRetry={load} />
        </SafeAreaView>
      </Screen>
    );
  }

  return (
    <Screen style={{ backgroundColor: colors.todayBg }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
              tintColor={colors.foodAccent}
            />
          }
        >
          <View style={styles.top}>
            <Text style={styles.title}>Food</Text>
            <Pressable
              onPress={() => router.push('/calorie-goal')}
              hitSlop={8}
              style={styles.todayPill}
              accessibilityLabel="Today"
            >
              <Text style={styles.todayPillText}>Today</Text>
            </Pressable>
          </View>

          <View style={styles.calCard}>
            <View style={styles.calRow}>
              <CalorieRing left={left} progress={pct} />
              <View style={styles.macroCol}>
                <MacroBar label="Protein" value={protein} goal={proteinGoal} color={colors.foodAccent} />
                <MacroBar label="Carbs" value={carbs} goal={carbsGoal} color={colors.foodGold} />
                <MacroBar label="Fat" value={fat} goal={fatGoal} color={colors.foodAccent} last />
              </View>
            </View>
          </View>

          {MEALS.map((meal) => {
            const items = logs.filter((l) => l.meal_type === meal.key);
            const mealCal = Math.round(items.reduce((s, i) => s + Number(i.calories), 0));
            return (
              <View key={meal.key} style={styles.mealCard}>
                <View style={styles.mealHeader}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.mealTitle}>{meal.label}</Text>
                    <Text style={styles.mealCal}>{mealCal} kcal</Text>
                  </View>
                  <Pressable
                    style={styles.addBtn}
                    onPress={() => openAdd(meal.key)}
                    accessibilityLabel={`Add food to ${meal.label}`}
                    hitSlop={8}
                  >
                    <Text style={styles.addBtnText}>+ Add</Text>
                  </Pressable>
                </View>
                {items.length === 0 ? (
                  <Pressable
                    style={styles.emptyAdd}
                    onPress={() => openAdd(meal.key)}
                    accessibilityLabel={`Add food to ${meal.label}`}
                  >
                    <Text style={styles.emptyAddText}>Add food</Text>
                  </Pressable>
                ) : (
                  items.map((item, index) => (
                    <View
                      key={item.id}
                      style={[styles.itemRow, index > 0 && styles.itemRowBorder]}
                    >
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.itemName}>
                          {decodeHtmlEntities(item.food_name)}
                        </Text>
                        <Text style={styles.itemMeta}>
                          {item.servings} × {item.serving_label}
                        </Text>
                        <View style={styles.itemActions}>
                          <Pressable
                            onPress={() => openEdit(item)}
                            hitSlop={8}
                            accessibilityLabel={`Edit ${item.food_name}`}
                          >
                            <Text style={styles.actionEdit}>Edit</Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              confirmRemove(item.id, decodeHtmlEntities(item.food_name))
                            }
                            hitSlop={8}
                            accessibilityLabel={`Delete ${item.food_name}`}
                          >
                            <Text style={styles.actionDelete}>Delete</Text>
                          </Pressable>
                        </View>
                      </View>
                      <Text style={styles.itemCal}>{Math.round(Number(item.calories))}</Text>
                    </View>
                  ))
                )}
              </View>
            );
          })}
        </ScrollView>

        <Modal
          visible={!!editItem}
          transparent
          animationType="fade"
          onRequestClose={() => setEditItem(null)}
        >
          <Pressable style={styles.editBackdrop} onPress={() => setEditItem(null)}>
            <Pressable style={styles.editSheet} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.editTitle} numberOfLines={2}>
                {editItem ? decodeHtmlEntities(editItem.food_name) : ''}
              </Text>
              <Text style={styles.editSub}>
                {editItem?.serving_label || 'serving'} per serving
              </Text>
              <View style={styles.stepper}>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() =>
                    setEditServings(Math.max(0.5, Math.round((editServings - 0.5) * 10) / 10))
                  }
                >
                  <Text style={styles.stepGlyph}>−</Text>
                </Pressable>
                <Text style={styles.stepVal}>{editServings}</Text>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() =>
                    setEditServings(Math.round((editServings + 0.5) * 10) / 10)
                  }
                >
                  <Text style={styles.stepGlyph}>+</Text>
                </Pressable>
              </View>
              <Pressable
                style={[styles.editSave, savingEdit && { opacity: 0.6 }]}
                onPress={saveEdit}
                disabled={savingEdit}
              >
                <Text style={styles.editSaveText}>{savingEdit ? 'Saving…' : 'Save'}</Text>
              </Pressable>
              <Pressable onPress={() => setEditItem(null)} style={{ paddingVertical: 10 }}>
                <Text style={styles.editCancel}>Cancel</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </Screen>
  );
}

function MacroBar({
  label,
  value,
  goal,
  color,
  last,
}: {
  label: string;
  value: number;
  goal: number;
  color: string;
  last?: boolean;
}) {
  const w = Math.min(100, (value / Math.max(goal, 1)) * 100);
  const fill = useSharedValue(0);
  useEffect(() => {
    fill.value = withTiming(w, { duration: 640, easing: fluidEase });
  }, [fill, w]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value}%` }));
  return (
    <View style={{ marginBottom: last ? 0 : 19 }}>
      <View style={styles.macroHead}>
        <Text style={styles.macroLabel}>{label}</Text>
        <Text style={styles.macroVal}>
          <Text style={styles.macroValInk}>{Math.round(value)} / </Text>
          <Text style={styles.macroValMuted}>{goal} g</Text>
        </Text>
      </View>
      <View style={styles.macroTrack}>
        <Animated.View style={[styles.macroFill, { backgroundColor: color }, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 23,
    paddingBottom: Platform.OS === 'web' ? 150 : 180,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  title: {
    fontFamily: fonts.displayMedium,
    fontSize: 36,
    fontWeight: '500',
    color: colors.onBg,
  },
  todayPill: {
    backgroundColor: colors.foodTodayPill,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 13,
  },
  todayPillText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.todayPillText,
  },
  calCard: {
    backgroundColor: colors.todayCard,
    borderRadius: 25,
    paddingVertical: 23,
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  calRow: { flexDirection: 'row', gap: 20, alignItems: 'center' },
  macroCol: { flex: 1 },
  macroHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  macroLabel: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.todayInk,
  },
  macroVal: { fontFamily: fonts.body, fontSize: 16 },
  macroValInk: { color: colors.todayInk, fontWeight: '600' },
  macroValMuted: { color: colors.todayMuted },
  macroTrack: {
    height: 8,
    backgroundColor: colors.foodTrack,
    borderRadius: 999,
    overflow: 'hidden',
  },
  macroFill: { height: 8, borderRadius: 999 },
  mealCard: {
    backgroundColor: colors.todayCard,
    borderRadius: 25,
    paddingVertical: 20,
    paddingHorizontal: 23,
    marginBottom: 15,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 12,
  },
  mealTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 21,
    color: colors.todayInk,
    fontWeight: '600',
  },
  mealCal: {
    fontFamily: fonts.body,
    fontWeight: '500',
    fontSize: 16,
    color: colors.todayMuted,
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: colors.beige,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  addBtnText: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 15,
    fontWeight: '600',
    color: colors.onBeige,
  },
  emptyAdd: {
    borderWidth: 1,
    borderColor: colors.foodDivider,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 22,
    alignItems: 'center',
    marginTop: 6,
  },
  emptyAddText: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '600',
    color: colors.todayMuted,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 15,
    paddingVertical: 16,
  },
  itemRowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.foodDivider,
  },
  itemName: {
    fontFamily: fonts.body,
    color: colors.todayInk,
    fontSize: 19,
    fontWeight: '600',
  },
  itemMeta: {
    fontFamily: fonts.body,
    color: colors.todayMuted,
    fontSize: 16,
    marginTop: 3,
  },
  itemActions: { flexDirection: 'row', gap: 16, marginTop: 10 },
  actionEdit: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '700',
    color: colors.pine,
  },
  actionDelete: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '700',
    color: '#B42318',
  },
  itemCal: {
    fontFamily: fonts.body,
    color: colors.todayInk,
    fontSize: 18,
    fontWeight: '500',
    marginTop: 1,
  },
  editBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 28, 0.45)',
    justifyContent: 'flex-end',
  },
  editSheet: {
    backgroundColor: colors.todayCard,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 22,
    paddingBottom: 36,
  },
  editTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    color: colors.todayInk,
    fontWeight: '600',
  },
  editSub: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.todayMuted,
    marginTop: 4,
    marginBottom: 16,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18 },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepGlyph: { fontSize: 22, color: colors.onBeige, fontWeight: '600' },
  stepVal: { fontFamily: fonts.body, fontSize: 22, fontWeight: '700', color: colors.todayInk, minWidth: 36, textAlign: 'center' },
  editSave: {
    backgroundColor: colors.beige,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  editSaveText: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 17,
    fontWeight: '600',
    color: colors.onBeige,
  },
  editCancel: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.todayMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
});
