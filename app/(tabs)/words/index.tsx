import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EntryRow } from '@/src/components/journal/EntryRow';
import { LevelMeter } from '@/src/components/ui/LevelMeter';
import { useReloadOnFocus } from '@/src/components/ui/useReloadOnFocus';
import { getWord } from '@/src/content';
import { matchesWord } from '@/src/domain/journal';
import { dueLabel, LEVEL_NAMES, levelName } from '@/src/domain/levels';
import { useJournal } from '@/src/stores/journal';
import { useToday } from '@/src/stores/today';
import { useWords } from '@/src/stores/words';
import { useTheme } from '@/src/theme';

type Tab = 'words' | 'journal';

export default function MyWordsScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('words');
  const [level, setLevel] = useState<number | null>(null);
  const items = useWords((s) => s.items);
  const { all, results, term, setTerm } = useJournal();
  const today = useToday((s) => s.today);
  const reload = useCallback(() => {
    useWords.getState().load();
    useJournal.getState().load();
  }, []);
  useReloadOnFocus(reload);

  // Progress rows whose word left the content bank are kept but hidden.
  const words = items.flatMap((p) => {
    const w = getWord(p.wordId);
    return w ? [{ p, w }] : [];
  });
  const shownWords = words.filter(({ p, w }) => (level == null || p.level === level) && matchesWord(w, term));
  const text = { color: colors.muted, fontFamily: fonts.sans, fontSize: type.body };

  const segment = (t: Tab, label: string): React.JSX.Element => (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: tab === t }}
      onPress={() => setTab(t)}
      style={[styles.segment, tab === t && { backgroundColor: colors.surface }]}
    >
      <Text style={{ color: tab === t ? colors.ink : colors.muted, fontFamily: fonts.sansMedium, fontSize: type.body + 1 }}>{label}</Text>
    </Pressable>
  );

  const header = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={{ flex: 1, color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title }}>
          My Words
        </Text>
        {tab === 'journal' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add a sentence"
            onPress={() => router.push({ pathname: '/journal/edit', params: { source: 'manual' } })}
            style={styles.icon}
          >
            <Ionicons name="add" size={28} color={colors.accent} />
          </Pressable>
        ) : null}
      </View>
      <View style={[styles.segments, { backgroundColor: colors.accentTint }]} accessibilityRole="tablist">
        {segment('words', `Words · ${words.length}`)}
        {segment('journal', `Journal · ${all.length}`)}
      </View>
      <View style={[styles.search, { borderColor: colors.hairline }]}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={term}
          onChangeText={setTerm}
          placeholder="Search words and sentences"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Search words and sentences"
          autoCorrect={false}
          style={{ flex: 1, minHeight: 44, color: colors.ink, fontFamily: fonts.sans, fontSize: type.body + 1 }}
        />
      </View>
      {tab === 'words' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {[null, 1, 2, 3, 4].map((l) => {
            const on = level === l;
            return (
              <Pressable
                key={String(l)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setLevel(l)}
                style={[styles.chip, { borderColor: on ? colors.ink : colors.hairline, backgroundColor: on ? colors.ink : 'transparent' }]}
              >
                <Text style={{ color: on ? colors.onInk : colors.ink, fontFamily: fonts.sansMedium, fontSize: type.body }}>
                  {l == null ? 'All' : LEVEL_NAMES[l - 1]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );

  const empty = (none: boolean, emptyText: string): React.JSX.Element => <Text style={text}>{none ? emptyText : 'Nothing matches.'}</Text>;
  const listStyle = { paddingTop: insets.top + 24, paddingHorizontal: 24, paddingBottom: 24 };

  if (tab === 'journal') {
    return (
      <FlatList
        style={{ backgroundColor: colors.ground }}
        contentContainerStyle={listStyle}
        keyboardShouldPersistTaps="handled"
        data={results}
        keyExtractor={(e) => String(e.id)}
        ListHeaderComponent={header}
        ListEmptyComponent={empty(all.length === 0, 'Sentences you write will appear here.')}
        renderItem={({ item }) => (
          <EntryRow
            entry={item}
            word={getWord(item.wordId)?.word}
            onPress={() => router.push({ pathname: '/journal/edit', params: { entryId: String(item.id) } })}
          />
        )}
      />
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.ground }}
      contentContainerStyle={listStyle}
      keyboardShouldPersistTaps="handled"
      data={shownWords}
      keyExtractor={(r) => r.p.wordId}
      ListHeaderComponent={header}
      ListEmptyComponent={empty(words.length === 0, 'Words you learn will appear here.')}
      renderItem={({ item: { p, w } }) => (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/words/${w.id}`)} style={[styles.row, { borderTopColor: colors.hairline }]}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.definition + 1 }}>{w.word}</Text>
            <Text numberOfLines={1} style={text}>
              {w.definition}
            </Text>
          </View>
          <View style={styles.right}>
            <LevelMeter level={p.level} />
            <Text style={[text, { fontSize: type.body - 1 }]}>
              {levelName(p.level)} · {dueLabel(today, p.dueOn)}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: { gap: 16, marginBottom: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  icon: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  segments: { flexDirection: 'row', borderRadius: 14, padding: 4 },
  segment: { flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14 },
  chips: { gap: 8 },
  chip: { minHeight: 44, paddingHorizontal: 18, borderWidth: 1, borderRadius: 22, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth, minHeight: 44 },
  right: { alignItems: 'flex-end', gap: 8 },
});
