import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNexusStore } from '../../store/nexusStore';
import { Colors } from '../../constants/Colors';

export default function TrendingScreen() {
  const { trending } = useNexusStore();
  const theme = Colors.light;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.surface2 }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.header, { color: theme.text }]}>Trending Topics</Text>
        
        {trending.map((t: any, i: number) => (
          <View key={t.topic} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.rank, { color: theme.text3 }]}>#{i + 1}</Text>
            <View style={styles.info}>
              <Text style={[styles.topic, { color: theme.text }]}>{t.topic}</Text>
              <Text style={[styles.count, { color: theme.text2 }]}>{t.count} opinions</Text>
            </View>
            <Text style={[styles.sentiment, { color: t.avgSentiment > 0 ? theme.positive : theme.negative }]}>
              {t.avgSentiment > 0 ? '+' : ''}{t.avgSentiment.toFixed(2)} avg
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16 },
  header: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  rank: { width: 32, fontSize: 16, fontWeight: '700' },
  info: { flex: 1 },
  topic: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  count: { fontSize: 12 },
  sentiment: { fontSize: 13, fontWeight: '600' },
});
