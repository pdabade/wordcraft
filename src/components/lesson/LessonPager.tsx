import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WordEntry } from '@/src/content/types';
import { useTheme } from '@/src/theme';
import { CARD_TITLES, LessonCard } from './cards';

interface Props {
  word: WordEntry;
  /** Last-card button: "I've learned this" when completing, "Done" when revisiting. */
  finishLabel: string;
  onFinish: () => void;
  onClose: () => void;
}

const PAGES = CARD_TITLES.map((_, i) => i);

export function LessonPager({ word, finishLabel, onFinish, onClose }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<number>>(null);
  const [page, setPage] = useState(0);
  const last = page === PAGES.length - 1;

  const go = (i: number): void => {
    list.current?.scrollToIndex({ index: i, animated: true });
    setPage(i);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.ground, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.header}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} style={styles.icon}>
          <Ionicons name="close" size={24} color={colors.muted} />
        </Pressable>
        <Text
          style={{ flex: 1, color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' }}
        >
          {CARD_TITLES[page]}
        </Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>
          {page + 1} of {PAGES.length}
        </Text>
      </View>

      <FlatList
        ref={list}
        data={PAGES}
        keyExtractor={String}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: 24 }}>
            <ScrollView
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}
              contentContainerStyle={styles.cardContent}
            >
              <LessonCard w={word} index={item} />
            </ScrollView>
          </View>
        )}
      />

      <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {PAGES.map((i) => (
          <View key={i} style={[styles.dot, { backgroundColor: i === page ? colors.ink : colors.hairline, width: i === page ? 18 : 6 }]} />
        ))}
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={() => go(page - 1)}
          disabled={page === 0}
          accessibilityRole="button"
          accessibilityLabel="Back"
          accessibilityState={{ disabled: page === 0 }}
          style={[styles.back, { borderColor: colors.hairline, opacity: page === 0 ? 0.4 : 1 }]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </Pressable>
        <Pressable
          onPress={() => (last ? onFinish() : go(page + 1))}
          accessibilityRole="button"
          style={[styles.next, { backgroundColor: colors.ink }]}
        >
          <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 2 }}>{last ? finishLabel : 'Next'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 24, paddingBottom: 16 },
  icon: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  card: { flex: 1, borderWidth: StyleSheet.hairlineWidth, borderRadius: 20 },
  cardContent: { padding: 24, gap: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: 16 },
  dot: { height: 6, borderRadius: 3 },
  footer: { flexDirection: 'row', gap: 12, paddingHorizontal: 24 },
  back: { width: 56, minHeight: 52, borderWidth: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  next: { flex: 1, minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
