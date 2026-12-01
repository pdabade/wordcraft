import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { difficultyLabel } from '@/src/components/lesson/cards';
import { useReloadOnFocus } from '@/src/components/ui/useReloadOnFocus';
import { allWords } from '@/src/content';
import { longDate } from '@/src/domain/dates';
import { useToday } from '@/src/stores/today';
import { useTheme } from '@/src/theme';

export default function TodayScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useToday();
  useReloadOnFocus(s.load);

  const label = { color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' as const };
  const meta = { color: colors.muted, fontFamily: fonts.sans, fontSize: type.body };
  const card = [styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }];
  const w = s.word;
  const subtitle = [w && `Word ${w.seq} of ${allWords().length}`, s.streak.current > 0 && `${s.streak.current}-day streak`].filter(Boolean).join(' · ');

  return (
    <ScrollView style={{ backgroundColor: colors.ground }} contentContainerStyle={[styles.root, { paddingTop: insets.top + 24 }]}>
      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          <Text style={[label, { color: colors.muted }]}>{longDate(s.today)}</Text>
          {subtitle ? <Text style={meta}>{subtitle}</Text> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')} style={styles.gear}>
          <Ionicons name="settings-outline" size={26} color={colors.muted} />
        </Pressable>
      </View>

      {w ? (
        <View style={card}>
          <Text style={label}>Today&apos;s word</Text>
          <Text style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.word, lineHeight: type.word * 1.15 }}>{w.word}</Text>
          <Text style={meta}>
            {w.respelling} · {w.ipa}
          </Text>
          <Text style={meta}>
            <Text style={{ fontFamily: fonts.serifItalic, fontSize: type.body + 2 }}>{w.partOfSpeech}</Text> · {difficultyLabel(w)}
          </Text>
          <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.hairline }} />
          <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.definition, lineHeight: type.definition * 1.35 }}>
            {w.definition}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/lesson/${w.id}`)}
            style={[styles.primary, { backgroundColor: colors.ink }]}
          >
            <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 2 }}>
              {s.completed ? 'Read again' : 'Begin lesson'}
            </Text>
            {s.completed ? null : <Text style={{ color: colors.onInk, fontFamily: fonts.sans, fontSize: type.body, opacity: 0.75 }}>5 min →</Text>}
          </Pressable>
        </View>
      ) : (
        <View style={card}>
          <Text style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title }}>Bank complete</Text>
        </View>
      )}

      <View style={card}>
        <View style={styles.revRow}>
          <View style={{ gap: 4 }}>
            <Text style={[label, { color: colors.muted }]}>Revision</Text>
            <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.title - 6 }}>
              {s.dueCount} {s.dueCount === 1 ? 'word' : 'words'} due
            </Text>
          </View>
          {s.dueCount > 0 ? (
            <Pressable accessibilityRole="button" onPress={() => router.push('/review/session')} style={[styles.outline, { borderColor: colors.accent }]}>
              <Text style={{ color: colors.accent, fontFamily: fonts.sansMedium, fontSize: type.body + 2 }}>Start</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {s.nudge ? (
        <View style={styles.nudge}>
          <Ionicons name="pencil-outline" size={22} color={colors.accent} />
          <Text style={[meta, { flex: 1, lineHeight: type.body * 1.5 }]}>
            You haven&apos;t written a sentence with <Text style={{ fontFamily: fonts.serifItalic, color: colors.ink }}>{s.nudge.word}</Text> yet.{' '}
            <Text
              accessibilityRole="link"
              onPress={() => s.nudge && router.push({ pathname: '/journal/edit', params: { wordId: s.nudge.id, source: 'manual' } })}
              style={{ color: colors.accent, fontFamily: fonts.sansMedium }}
            >
              Write one
            </Text>
          </Text>
        </View>
      ) : null}

      {__DEV__ ? (
        <View style={styles.dev}>
          <Text style={meta}>Dev day offset: {s.dayOffset > 0 ? `+${s.dayOffset}` : s.dayOffset}</Text>
          {([['−1', -1], ['+1', 1], ['Reset', null]] as const).map(([t, d]) => (
            <Pressable key={t} accessibilityRole="button" onPress={() => s.shiftDay(d)} style={[styles.devBtn, { borderColor: colors.hairline }]}>
              <Text style={meta}>{t}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 24, gap: 20 },
  card: { borderWidth: 1, borderRadius: 20, padding: 24, gap: 10 },
  primary: { minHeight: 52, borderRadius: 14, paddingHorizontal: 20, marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  revRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  outline: { minHeight: 48, paddingHorizontal: 24, borderWidth: 1, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  gear: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  nudge: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', paddingHorizontal: 4 },
  dev: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  devBtn: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
