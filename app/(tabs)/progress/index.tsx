import { router } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReloadOnFocus } from '@/src/components/ui/useReloadOnFocus';
import { getWord } from '@/src/content';
import { weekLabel } from '@/src/domain/dates';
import { LEVEL_NAMES } from '@/src/domain/levels';
import { useProgress } from '@/src/stores/progress';
import { useToday } from '@/src/stores/today';
import { useTheme } from '@/src/theme';

/** The single accent at rising strength, one step per level. */
const LEVEL_OPACITY = [0.25, 0.5, 0.75, 1];

export default function ProgressScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const p = useProgress();
  const reload = useCallback(() => {
    useToday.getState().load();
    useProgress.getState().load(useToday.getState().today);
  }, []);
  useReloadOnFocus(reload);

  const label = { color: colors.muted, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' as const };
  const meta = { color: colors.muted, fontFamily: fonts.sans, fontSize: type.body };
  const big = { color: colors.ink, fontFamily: fonts.serif, fontSize: type.title + 6 };
  const total = p.levels.reduce((a, b) => a + b, 0);
  const tiles: [number, string][] = [
    [p.streak.current, p.streak.longest > p.streak.current ? `day streak · longest ${p.streak.longest}` : 'day streak'],
    [p.introduced, 'words introduced'],
    [p.levels[3], 'mastered'],
    [p.dueToday, 'due today'],
  ];
  const w = p.thisWeek;
  const revise = p.reviseThese.map((id) => getWord(id)?.word ?? id);

  return (
    <ScrollView style={{ backgroundColor: colors.ground }} contentContainerStyle={[styles.root, { paddingTop: insets.top + 24 }]}>
      <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title }}>
        Progress
      </Text>

      {p.runway ? <Text style={[meta, { color: colors.accent }]}>{p.runway}</Text> : null}

      <View style={[styles.grid, { borderColor: colors.hairline, backgroundColor: colors.surface }]}>
        {tiles.map(([n, l], i) => (
          <View
            key={l}
            style={[
              styles.tile,
              { borderColor: colors.hairline, borderLeftWidth: i % 2 ? StyleSheet.hairlineWidth : 0, borderTopWidth: i > 1 ? StyleSheet.hairlineWidth : 0 },
            ]}
          >
            <Text style={big}>{n}</Text>
            <Text style={meta}>{l}</Text>
          </View>
        ))}
      </View>

      <Text style={label}>Where your words are</Text>
      {total > 0 ? (
        <View style={styles.bar}>
          {p.levels.map((n, i) =>
            n > 0 ? <View key={i} style={{ flex: n, height: 12, borderRadius: 3, backgroundColor: colors.accent, opacity: LEVEL_OPACITY[i] }} /> : null,
          )}
        </View>
      ) : null}
      <View style={styles.legend}>
        {LEVEL_NAMES.map((name, i) => (
          <View key={name} style={styles.legendItem}>
            <View style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: colors.accent, opacity: LEVEL_OPACITY[i] }} />
            <Text style={[meta, { flex: 1, color: colors.ink }]}>{name}</Text>
            <Text style={{ color: colors.ink, fontFamily: fonts.sansSemiBold, fontSize: type.body }}>{p.levels[i]}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { borderColor: colors.hairline }]}>
        <View style={styles.cardHead}>
          <Text style={[label, { color: colors.accent, flex: 1 }]}>Weekly challenge</Text>
          {p.weekKey ? <Text style={meta}>{weekLabel(p.weekKey)}</Text> : null}
        </View>
        {!p.canChallenge ? (
          <Text style={meta}>The weekly challenge opens after 5 words.</Text>
        ) : (
          <>
            {w ? (
              <>
                <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.title - 4 }}>
                  {w.best.score} of {w.best.total} <Text style={[meta, { fontSize: type.body + 3 }]}>best · {w.latest.score} latest</Text>
                </Text>
                <Text style={meta}>
                  {revise.length ? (
                    <>
                      Revise these: <Text style={{ fontFamily: fonts.serifItalic, color: colors.ink }}>{revise.join(', ')}</Text>
                    </>
                  ) : (
                    'Nothing to revise'
                  )}
                </Text>
              </>
            ) : (
              <Text style={meta}>Not taken yet</Text>
            )}
            <View style={styles.actions}>
              {p.challengeEmpty ? (
                <Text style={[meta, { flex: 1 }]}>No new words this week. Learn a word to unlock the challenge.</Text>
              ) : (
                <Pressable accessibilityRole="button" onPress={() => router.push('/challenge')} style={[styles.pill, { backgroundColor: colors.ink }]}>
                  <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 1 }}>{w ? 'Retake' : 'Start'}</Text>
                </Pressable>
              )}
              {p.weeks.length ? (
                <Pressable accessibilityRole="button" onPress={() => router.push('/progress/weeks')} style={styles.link}>
                  <Text style={{ color: colors.accent, fontFamily: fonts.sansMedium, fontSize: type.body + 1 }}>Past weeks</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        )}
      </View>

      <Text style={label}>Last 14 days</Text>
      <View style={styles.dots} accessibilityLabel={`${p.days.filter((d) => d.done).length} of the last 14 days completed`}>
        {p.days.map((d) => (
          <View
            key={d.date}
            style={[
              styles.dot,
              d.done
                ? { backgroundColor: d.isToday ? colors.accent : colors.ink, borderColor: d.isToday ? colors.accent : colors.ink }
                : { borderColor: colors.hairline },
            ]}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 24, gap: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', borderWidth: 1, borderRadius: 20, overflow: 'hidden' },
  tile: { width: '50%', padding: 20, gap: 4 },
  bar: { flexDirection: 'row', gap: 4 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, columnGap: 24 },
  legendItem: { width: '45%', flexDirection: 'row', alignItems: 'center', gap: 10 },
  card: { borderWidth: 1, borderRadius: 20, padding: 22, gap: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 20, marginTop: 4 },
  pill: { minHeight: 48, paddingHorizontal: 26, borderRadius: 24, justifyContent: 'center' },
  link: { minHeight: 44, justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'space-between' },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5 },
});
