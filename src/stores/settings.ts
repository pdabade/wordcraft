import { create } from 'zustand';
import { getReminderSettings, setReminderSettings } from '@/src/db/repos/settings';
import { DEFAULT_REMINDERS, shiftTime, type ReminderSettings } from '@/src/domain/reminders';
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
