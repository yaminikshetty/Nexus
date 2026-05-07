import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNexusStore } from '../../store/nexusStore';
import OpinionCard from '../../components/OpinionCard';
import { Colors } from '../../constants/Colors';

export default function FeedScreen() {
  const { opinions } = useNexusStore();
  const theme = Colors.light;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.surface2 }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {opinions.map((op: any) => (
          <OpinionCard key={op.id} opinion={op} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 16,
  },
});
