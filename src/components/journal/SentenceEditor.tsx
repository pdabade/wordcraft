import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/src/theme';

interface Props {
  word: string;
  checklist: string[];
  initialText?: string;
  initialChecked?: boolean;
  /** Read-only after the review exercise saves. */
  locked?: boolean;
  onSave: (text: string, allTicked: boolean) => void;
}

/** Sentence field plus the common-mistakes checklist; every box ticked = self-checked. */
export function SentenceEditor({ word, checklist, initialText = '', initialChecked = false, locked = false, onSave }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const [text, setText] = useState(initialText);
  const [ticked, setTicked] = useState<boolean[]>(() => checklist.map(() => initialChecked));
  const body = { color: colors.ink, fontFamily: fonts.sans, fontSize: type.body, lineHeight: type.body * 1.45 };
  const canSave = text.trim().length > 0;

  const edit = (t: string): void => {
    setText(t);
    // A changed sentence has to be checked again.
    setTicked(checklist.map(() => false));
  };

  return (
    <View style={styles.root}>
      <TextInput
        value={text}
        onChangeText={edit}
        editable={!locked}
        multiline
        autoFocus={!locked && !initialText}
        accessibilityLabel={`Your sentence using ${word}`}
        style={[styles.input, body, { borderColor: colors.hairline, backgroundColor: colors.surface }]}
      />
      <Text style={{ color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' }}>
        Check your sentence
      </Text>
      {checklist.map((item, i) => (
        <Pressable
          key={item}
          disabled={locked}
          onPress={() => setTicked((t) => t.map((v, j) => (j === i ? !v : v)))}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: ticked[i], disabled: locked }}
          style={styles.check}
        >
          <Ionicons name={ticked[i] ? 'checkbox' : 'square-outline'} size={22} color={ticked[i] ? colors.accent : colors.muted} />
          <Text style={[body, { flex: 1 }]}>{item}</Text>
        </Pressable>
      ))}
      {locked ? null : (
        <Pressable
          disabled={!canSave}
          onPress={() => onSave(text, ticked.every(Boolean))}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSave }}
          style={[styles.save, { backgroundColor: colors.ink, opacity: canSave ? 1 : 0.4 }]}
        >
          <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 1 }}>Save</Text>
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
