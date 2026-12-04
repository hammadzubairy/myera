import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, IconBtn, Screen, Title } from '../src/components/ui';
import { api } from '../src/lib/api';
import {
  dismissAnnouncementIds,
  getCachedAnnouncements,
  getDismissedAnnouncementIds,
  prefetchAnnouncements,
  setAnnouncementUnreadCount,
  setCachedAnnouncements,
} from '../src/lib/announcementsCache';
import { goBackOr } from '../src/lib/nav';
import { notify } from '../src/lib/notify';
import { colors, fonts } from '../src/theme';

function filterDismissed(list: any[], dismissed: Set<string>) {
  if (!dismissed.size) return list;
  return list.filter((a) => !dismissed.has(String(a.id)));
}

export default function AnnouncementsScreen() {
  const cached = getCachedAnnouncements();
  const [items, setItems] = useState<any[]>(cached || []);
  const [loading, setLoading] = useState(!cached);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState<'read' | 'clear' | null>(null);

  const load = useCallback(async (showSpinner = false) => {
    if (showSpinner && !getCachedAnnouncements()?.length) setLoading(true);
    try {
      const [list, dismissed] = await Promise.all([
        prefetchAnnouncements(async () => {
          const { announcements } = await api.getAnnouncements();
          return announcements || [];
        }),
        getDismissedAnnouncementIds(),
      ]);
      const visible = filterDismissed(list, dismissed);
      setItems(visible);
      setCachedAnnouncements(list);
      const unread = visible.filter((a) => !a.read).length;
      setAnnouncementUnreadCount(unread);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      const hit = getCachedAnnouncements();
      if (hit) {
        getDismissedAnnouncementIds().then((dismissed) => {
          setItems(filterDismissed(hit, dismissed));
          setLoading(false);
        });
      }
      load(!hit);
    }, [load])
  );

  async function openItem(a: any) {
    if (!a.read) {
      try {
        await api.markAnnouncementRead(a.id);
        setItems((prev) => {
          const next = prev.map((x) => (x.id === a.id ? { ...x, read: true } : x));
          setCachedAnnouncements(next);
          setAnnouncementUnreadCount(next.filter((x) => !x.read).length);
          return next;
        });
      } catch {
        /* ignore */
      }
    }
  }

  async function markAllOnServer(list: any[]) {
    try {
      await api.markAllAnnouncementsRead();
      return;
    } catch {
      /* Production may not have /read-all yet — fall back per item. */
    }
    const unread = list.filter((a) => !a.read);
    await Promise.all(
      unread.map((a) => api.markAnnouncementRead(a.id).catch(() => undefined))
    );
  }

  async function markAllRead() {
    if (busy) return;
    try {
      setBusy('read');
      await markAllOnServer(items);
      setItems((prev) => {
        const next = prev.map((x) => ({ ...x, read: true }));
        setCachedAnnouncements(next);
        return next;
      });
      setAnnouncementUnreadCount(0);
    } catch (e: any) {
      notify('Could not mark as read', e.message || String(e));
    } finally {
      setBusy(null);
    }
  }

  async function clearAll() {
    if (busy) return;
    try {
      setBusy('clear');
      const snapshot = items;
      const ids = snapshot.map((a) => String(a.id));
      await markAllOnServer(snapshot);
      await dismissAnnouncementIds(ids);
      setItems([]);
      setCachedAnnouncements([]);
      setAnnouncementUnreadCount(0);
    } catch (e: any) {
      notify('Could not clear', e.message || String(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen tab="community">
      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <IconBtn onPress={() => goBackOr('/(tabs)/today')}>
            <Text style={styles.back}>‹</Text>
          </IconBtn>
          <Title style={styles.headerTitle}>Announcements</Title>
          <View style={styles.topSpacer} />
        </View>
        {!loading && items.length > 0 ? (
          <View style={styles.actions}>
            <Pressable
              onPress={markAllRead}
              disabled={!!busy}
              hitSlop={6}
              style={styles.actionBtn}
            >
              <Text style={[styles.actionText, busy === 'read' && styles.actionBusy]}>
                {busy === 'read' ? 'Marking…' : 'Mark as Read'}
              </Text>
            </Pressable>
            <Pressable
              onPress={clearAll}
              disabled={!!busy}
              hitSlop={6}
              style={styles.actionBtn}
            >
              <Text style={[styles.actionText, busy === 'clear' && styles.actionBusy]}>
                {busy === 'clear' ? 'Clearing…' : 'Clear'}
              </Text>
            </Pressable>
          </View>
        ) : null}
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load(false);
                setRefreshing(false);
              }}
              tintColor={colors.pine}
            />
          }
        >
          {loading ? (
            <Card>
              <ActivityIndicator color={colors.pine} />
              <Text style={[styles.empty, { marginTop: 10 }]}>Loading announcements…</Text>
            </Card>
          ) : items.length === 0 ? (
            <Card>
              <Text style={styles.empty}>No announcements yet.</Text>
            </Card>
          ) : (
            items.map((a) => (
              <Pressable key={a.id} onPress={() => openItem(a)}>
                <Card style={styles.card}>
                  <View style={styles.head}>
                    {!a.read && <View style={styles.dot} />}
                    <Text style={[styles.title, a.read && styles.titleRead]}>{a.title}</Text>
                  </View>
                  <Text style={styles.body}>{a.body}</Text>
                  {!!a.published_at && (
                    <Text style={styles.meta}>
                      {new Date(a.published_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  )}
                </Card>
              </Pressable>
            ))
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
    marginTop: 6,
    marginBottom: 10,
  },
  back: { fontSize: 28, color: colors.pine, lineHeight: 30, marginTop: -2 },
  headerTitle: { flex: 1, textAlign: 'center' },
  topSpacer: { width: 36, height: 36 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 14,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  actionBtn: { paddingVertical: 4, paddingHorizontal: 2 },
  actionText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.onBg,
  },
  actionBusy: { opacity: 0.55 },
  scroll: { paddingBottom: Platform.OS === 'web' ? 24 : 110, gap: 10 },
  card: { marginBottom: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: colors.todayGold,
  },
  title: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
  },
  titleRead: { fontWeight: '600', color: colors.muted },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
    marginTop: 8,
    lineHeight: 22,
  },
  meta: {
    fontFamily: fonts.sub,
    fontSize: 12,
    color: colors.muted,
    marginTop: 10,
  },
  empty: {
    fontFamily: fonts.body,
    color: colors.muted,
    textAlign: 'center',
  },
});
