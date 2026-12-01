import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { formatTime, type ReminderSettings } from '@/src/domain/reminders';
import { useSettings } from '@/src/stores/settings';
import { useTheme } from '@/src/theme';

const ROWS: { kind: keyof ReminderSettings; label: string }[] = [
  { kind: 'daily', label: 'Daily word' },
  { kind: 'revision', label: 'Revision' },
];

export default function SettingsScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const { reminders, permission, load, setEnabled, shift } = useSettings();
  // Reload on focus so a permission changed in system settings shows up on return.
  useFocusEffect(useCallback(() => void load(), [load]));

  const denied = permission === 'denied';
  const body = { color: colors.ink, fontFamily: fonts.sans, fontSize: type.body + 1 };

  const stepper = (kind: keyof ReminderSettings, label: string, delta: number, a11y: string): React.JSX.Element => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={() => shift(kind, delta)}
      style={[styles.step, { borderColor: colors.hairline }]}
    >
      <Text style={body}>{label}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: colors.ground }} contentContainerStyle={styles.root}>
      <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title }}>
        Settings
      </Text>
      <Text style={{ color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' }}>
        Reminders
      </Text>

      {ROWS.map(({ kind, label }) => {
        const r = reminders[kind];
        const on = r.enabled && permission === 'granted';
        return (
          <View key={kind} style={[styles.block, { borderTopColor: colors.hairline }]}>
            <View style={styles.row}>
              <Text style={[body, { flex: 1 }]}>{label}</Text>
              <Text style={[body, { color: colors.muted }]}>{formatTime(r)}</Text>
              <Switch
                value={on}
                disabled={denied}
                onValueChange={(v) => void setEnabled(kind, v)}
                accessibilityLabel={`${label} reminder`}
                trackColor={{ true: colors.accent, false: colors.hairline }}
                thumbColor={colors.surface}
              />
            </View>
            {on ? (
              <View style={styles.row}>
                {stepper(kind, '− h', -60, `${label}: one hour earlier`)}
                {stepper(kind, '+ h', 60, `${label}: one hour later`)}
                {stepper(kind, '− 5', -5, `${label}: five minutes earlier`)}
                {stepper(kind, '+ 5', 5, `${label}: five minutes later`)}
              </View>
            ) : null}
          </View>
        );
      })}

      {denied ? (
        <View style={{ gap: 6 }}>
          <Text style={[body, { color: colors.muted }]}>Notifications are off for Wordcraft.</Text>
          <Text accessibilityRole="link" onPress={() => void Linking.openSettings()} style={[body, { color: colors.accent, minHeight: 44 }]}>
            Open settings
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 24, gap: 16 },
  block: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  step: { flex: 1, minHeight: 44, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
