import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SentenceEditor } from '@/src/components/journal/SentenceEditor';
import { getWord } from '@/src/content';
import type { JournalSource } from '@/src/db/repos/journal';
import { useJournal } from '@/src/stores/journal';
import { useWords } from '@/src/stores/words';
import { useTheme } from '@/src/theme';

type Params = { wordId?: string; entryId?: string; source?: JournalSource };

export default function EditSentenceScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<Params>();
  const { save, remove, get } = useJournal();
  const { items: learned, load: loadWords } = useWords();

  const entry = params.entryId ? get(Number(params.entryId)) : null;
  const word = getWord(entry?.wordId ?? params.wordId ?? '');

  useEffect(() => {
    if (!word) loadWords();
  }, [word, loadWords]);

  const header = (title: string): React.JSX.Element => (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={{ flex: 1, color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title - 6 }}>
        {title}
      </Text>
      <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} style={styles.icon}>
        <Ionicons name="close" size={24} color={colors.muted} />
      </Pressable>
    </View>
  );

  // Adding from the Journal tab: pick one of the learned words first.
  if (!word) {
    const words = learned.flatMap((p) => getWord(p.wordId) ?? []);
    return (
      <View style={[styles.root, { backgroundColor: colors.ground, paddingTop: insets.top + 12 }]}>
        {header('New sentence')}
        <FlatList
          data={words}
          keyExtractor={(w) => w.id}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.setParams({ wordId: item.id, source: 'manual' })}
              style={[styles.pick, { borderTopColor: colors.hairline }]}
            >
              <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.definition }}>{item.word}</Text>
            </Pressable>
          )}
        />
      </View>
    );
  }

  const confirmDelete = (): void => {
    if (!entry) return;
    Alert.alert('Delete this sentence?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          remove(entry.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.ground }}>
      <ScrollView contentContainerStyle={[styles.root, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
        {header(entry ? 'Edit sentence' : 'New sentence')}
        <Text style={{ color: colors.ink, fontFamily: fonts.serifItalic, fontSize: type.definition + 4 }}>{word.word}</Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.serif, fontSize: type.story, lineHeight: type.story * 1.4 }}>{word.usageChallenge}</Text>
        <SentenceEditor
          word={word.word}
          checklist={word.commonMistakes}
          initialText={entry?.text}
          initialChecked={entry?.selfChecked}
          onSave={(text, selfChecked) => {
            save({ id: entry?.id, wordId: word.id, text, selfChecked, source: params.source ?? 'manual' });
            router.back();
          }}
        />
        {entry ? (
          <Pressable accessibilityRole="button" onPress={confirmDelete} style={styles.delete}>
            <Text style={{ color: colors.accent, fontFamily: fonts.sansMedium, fontSize: type.body + 1 }}>Delete</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: 24, gap: 14, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  icon: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  pick: { minHeight: 52, justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth },
  delete: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
