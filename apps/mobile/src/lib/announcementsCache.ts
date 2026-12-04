import AsyncStorage from '@react-native-async-storage/async-storage';

/** Shared cache so Community can prefetch before the Announcements screen opens. */
let cached: any[] | null = null;
let inflight: Promise<any[]> | null = null;
let unreadCount = 0;
const unreadListeners = new Set<(count: number) => void>();

const DISMISSED_KEY = 'myera.announcements.dismissed';

export function getCachedAnnouncements(): any[] | null {
  return cached;
}

export function setCachedAnnouncements(items: any[]) {
  cached = items;
}

export async function prefetchAnnouncements(fetcher: () => Promise<any[]>): Promise<any[]> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const items = await fetcher();
      cached = items;
      return items;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function getAnnouncementUnreadCount(): number {
  return unreadCount;
}

export function setAnnouncementUnreadCount(count: number) {
  unreadCount = Math.max(0, count);
  unreadListeners.forEach((fn) => {
    try {
      fn(unreadCount);
    } catch {
      /* ignore listener errors */
    }
  });
}

export function subscribeAnnouncementUnread(fn: (count: number) => void): () => void {
  unreadListeners.add(fn);
  fn(unreadCount);
  return () => {
    unreadListeners.delete(fn);
  };
}

export async function getDismissedAnnouncementIds(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(DISMISSED_KEY);
    if (!raw) return new Set();
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return new Set();
    return new Set(list.map(String));
  } catch {
    return new Set();
  }
}

export async function dismissAnnouncementIds(ids: string[]): Promise<Set<string>> {
  const current = await getDismissedAnnouncementIds();
  for (const id of ids) current.add(String(id));
  try {
    await AsyncStorage.setItem(DISMISSED_KEY, JSON.stringify([...current]));
  } catch {
    /* ignore */
  }
  return current;
}
