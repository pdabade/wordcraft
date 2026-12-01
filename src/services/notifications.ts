import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { allWords } from '@/src/content';
import { listDaily } from '@/src/db/repos/daily';
import { listProgress } from '@/src/db/repos/progress';
import { getReminderSettings } from '@/src/db/repos/settings';
import { todayKey } from '@/src/domain/dates';
import { planReminders } from '@/src/domain/reminders';

const CHANNEL = 'reminders';

export type PermissionState = 'granted' | 'denied' | 'undetermined';

/** Called once at startup: Android channel and the foreground behaviour. */
export async function setupNotifications(): Promise<void> {
  // The app already shows the same information while it is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    // AndroidImportance comes through a nested `export *`, which eslint-plugin-import cannot follow.
    // eslint-disable-next-line import/namespace
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Reminders', importance: Notifications.AndroidImportance.DEFAULT });
  }
}

export async function getPermission(): Promise<PermissionState> {
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return 'granted';
  return p.canAskAgain ? 'undetermined' : 'denied';
}

/** Asks only if the OS still allows asking (covers the Android 13+ prompt). */
export async function requestPermission(): Promise<PermissionState> {
  const current = await getPermission();
  if (current !== 'undetermined') return current;
  return (await Notifications.requestPermissionsAsync()).granted ? 'granted' : 'denied';
}

async function run(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const settings = getReminderSettings();
  if (!settings.daily.enabled && !settings.revision.enabled) return;
  if ((await getPermission()) !== 'granted') return;

  // Real clock: the dev day offset does not apply to reminders.
  const now = new Date();
  const today = todayKey(now);
  const progress = listProgress();
  const daily = listDaily();
  const todays = daily.find((r) => r.localDate === today);
  const taken = new Set([...progress.map((p) => p.wordId), ...daily.map((r) => r.wordId)]);

  const plan = planReminders(today, settings, {
    nowMinutes: now.getHours() * 60 + now.getMinutes(),
    lessonDoneToday: todays?.completedAt != null,
    todayHasWord: todays != null,
    newWordsLeft: allWords().filter((w) => !taken.has(w.id)).length,
    dueDates: progress.map((p) => p.dueOn),
  });

  for (const r of plan) {
    const [y, m, d] = r.date.split('-').map(Number);
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: { title: r.title, body: r.body, data: { url: r.url } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(y, m - 1, d, r.hour, r.minute), channelId: CHANNEL },
    });
  }
}

let chain: Promise<void> = Promise.resolve();

/**
 * The only function that schedules notifications: cancels everything and rebuilds 7 days from the database.
 * Calls are queued so overlapping rebuilds cannot leave duplicates.
 */
export function rescheduleAll(): Promise<void> {
  chain = chain.then(run).catch((e: unknown) => console.warn('rescheduleAll failed', e));
  return chain;
}
