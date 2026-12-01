import { Text, View } from 'react-native';
import { SentenceEditor } from '@/src/components/journal/SentenceEditor';
import type { SentenceTask } from '@/src/domain/questions';
import { useTheme } from '@/src/theme';

interface Props {
  task: SentenceTask;
  saved: boolean;
  onSave: (text: string, allTicked: boolean) => void;
}

export function SentenceExercise({ task, saved, onSave }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.story, lineHeight: type.story * 1.45 }}>{task.prompt}</Text>
      <SentenceEditor word={task.word} checklist={task.checklist} locked={saved} onSave={onSave} />
    </View>
  );
}
