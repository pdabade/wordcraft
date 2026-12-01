import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SentenceTask } from '@/src/domain/questions';
import { useTheme } from '@/src/theme';

interface Props {
  task: SentenceTask;
  saved: boolean;
  onSave: (text: string, allTicked: boolean) => void;
}

export function SentenceExercise({ task, saved, onSave }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const [text, setText] = useState('');
  const [ticked, setTicked] = useState<boolean[]>(() => task.checklist.map(() => false));
  const body = { color: colors.ink, fontFamily: fonts.sans, fontSize: type.body, lineHeight: type.body * 1.45 };

  return (
    <View style={styles.root}>
      <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.story, lineHeight: type.story * 1.45 }}>{task.prompt}</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        editable={!saved}
        multiline
        accessibilityLabel={`Your sentence using ${task.word}`}
        style={[styles.input, body, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
      />
      <Text style={{ color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' }}>
        Check your sentence
      </Text>
      {task.checklist.map((item, i) => (
        <Pressable
          key={item}
          disabled={saved}
          onPress={() => setTicked((t) => t.map((v, j) => (j === i ? !v : v)))}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: ticked[i], disabled: saved }}
          style={styles.check}
        >
          <Ionicons name={ticked[i] ? 'checkbox' : 'square-outline'} size={22} color={ticked[i] ? colors.accent : colors.muted} />
          <Text style={[body, { flex: 1 }]}>{item}</Text>
        </Pressable>
      ))}
      {saved ? null : (
        <Pressable
          disabled={!text.trim()}
          onPress={() => onSave(text, ticked.every(Boolean))}
          accessibilityRole="button"
          accessibilityState={{ disabled: !text.trim() }}
          style={[styles.save, { backgroundColor: colors.ink, opacity: text.trim() ? 1 : 0.4 }]}
        >
          <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 1 }}>Save sentence</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14 },
  input: { minHeight: 110, borderWidth: 1, borderRadius: 14, padding: 14, textAlignVertical: 'top' },
  check: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', minHeight: 44, paddingVertical: 6 },
  save: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
