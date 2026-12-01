import { router, useLocalSearchParams } from 'expo-router';
import { LessonPager } from '@/src/components/lesson/LessonPager';
import { ErrorScreen } from '@/src/components/ui/ErrorScreen';
import { getWord } from '@/src/content';
import { useToday } from '@/src/stores/today';

export default function LessonScreen(): React.JSX.Element {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const word = getWord(wordId);
  // Only today's unfinished lesson can be completed; every other visit is a read-only revisit.
  const completable = useToday((s) => s.word?.id === wordId && !s.completed);
  const complete = useToday((s) => s.complete);

  if (!word) return <ErrorScreen title="Word not found" message={wordId} onRetry={() => router.back()} />;

  return (
    <LessonPager
      word={word}
      finishLabel={completable ? "I've learned this" : 'Done'}
      onFinish={() => {
        if (completable) complete();
        router.back();
      }}
      onClose={() => router.back()}
    />
  );
}
