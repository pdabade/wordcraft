import { create } from 'zustand';
import { getReminderSettings, setReminderSettings } from '@/src/db/repos/settings';
import { DEFAULT_REMINDERS, shiftTime, type ReminderSettings } from '@/src/domain/reminders';
import type { Backup } from '@/src/domain/backup';
import { exportBackup, exportJournalCsv, exportWordsCsv, importBackup, pickBackup } from '@/src/services/backup';
import { useJournal } from './journal';
import { useProgress } from './progress';
import { useToday } from './today';
import { useWords } from './words';
import { getPermission, requestPermission, rescheduleAll, type PermissionState } from '@/src/services/notifications';

type Kind = keyof ReminderSettings;

interface SettingsState {
  reminders: ReminderSettings;
  permission: PermissionState;
  load: () => Promise<void>;
  setEnabled: (kind: Kind, on: boolean) => Promise<void>;
  shift: (kind: Kind, minutes: number) => void;
}

export const useSettings = create<SettingsState>((set, get) => {
  const save = (reminders: ReminderSettings): void => {
    setReminderSettings(reminders);
    set({ reminders });
    void rescheduleAll();
  };

  return {
    reminders: DEFAULT_REMINDERS,
    permission: 'undetermined',

    load: async () => {
      set({ reminders: getReminderSettings(), permission: await getPermission() });
    },

    setEnabled: async (kind, on) => {
      // Permission is asked the first time a reminder is switched on, never at launch.
      if (on) {
        const permission = await requestPermission();
        set({ permission });
        if (permission !== 'granted') return;
      }
      const r = get().reminders;
      save({ ...r, [kind]: { ...r[kind], enabled: on } });
    },

    shift: (kind, minutes) => {
      const r = get().reminders;
      save({ ...r, [kind]: shiftTime(r[kind], minutes) });
    },
  };
});

/** After an import every screen's data is stale: reload all stores and rebuild reminders. */
export function reloadAfterImport(): void {
  useToday.getState().load();
  useWords.getState().load();
  useJournal.getState().load();
  useProgress.getState().load(useToday.getState().today);
  void useSettings.getState().load();
  void rescheduleAll();
}

/** Export and import actions for the Settings screen; screens never call services directly. */
export const dataActions = {
  exportBackup,
  exportWordsCsv,
  exportJournalCsv,
  pickBackup,
  applyImport: (backup: Backup): void => {
    importBackup(backup);
    reloadAfterImport();
  },
};
