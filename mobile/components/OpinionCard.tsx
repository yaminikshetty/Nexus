import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import Avatar from './Avatar';
import { Colors } from '../constants/Colors';
import { timeAgo, sentimentColor } from '../utils/helpers';
import { useNexusStore } from '../store/nexusStore';

export default function OpinionCard({ opinion, isDark = false }: { opinion: any, isDark?: boolean }) {
  const router = useRouter();
  const theme = isDark ? Colors.dark : Colors.light;
  const { upvoteOpinion, setActiveRoom } = useNexusStore();

  const handleOpenDebate = () => {
    setActiveRoom(opinion.id);
    router.push(`/debate/${opinion.id}`);
  };

  const scoreWidth = `${Math.round(Math.abs(opinion.sentimentScore) * 100)}%`;
  const isPositive = opinion.sentimentScore > 0;

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {/* Header */}
      <View style={styles.header}>
        <Avatar user={opinion.user} />
        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={[styles.username, { color: theme.text }]}>{opinion.user.username}</Text>
            <View style={[styles.pill, { backgroundColor: theme.primaryLight }]}>
              <Text style={[styles.pillText, { color: theme.primary }]}>{opinion.topicTag}</Text>
            </View>
          </View>
          <Text style={[styles.time, { color: theme.text3 }]}>{timeAgo(opinion.createdAt)}</Text>
        </View>
      </View>

      {/* Body */}
      <Text style={[styles.content, { color: theme.text }]}>{opinion.content}</Text>

      {/* Sentiment Bar */}
      <View style={styles.sentimentContainer}>
        <View style={[styles.barTrack, { backgroundColor: theme.surface3 }]}>
          <View style={styles.centerTick} />
          <View 
            style={[
              styles.barFill, 
              { 
                backgroundColor: sentimentColor(opinion.sentimentLabel, theme),
                width: scoreWidth,
                left: isPositive ? '50%' : undefined,
                right: !isPositive ? '50%' : undefined,
              }
            ]} 
          />
        </View>
        <Text style={[styles.sentimentText, { color: sentimentColor(opinion.sentimentLabel, theme) }]}>
          {isPositive ? '+' : ''}{opinion.sentimentScore.toFixed(2)} <Text style={{ color: theme.text3 }}>({opinion.sentimentLabel})</Text>
        </Text>
      </View>

      {/* Actions */}
      <View style={[styles.actions, { borderTopColor: theme.border }]}>
        <View style={styles.actionLeft}>
          <TouchableOpacity onPress={() => upvoteOpinion(opinion.id)} style={styles.iconBtn}>
            <Text style={[styles.iconText, { color: theme.text3 }]}>↑ {opinion.upvotes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={[styles.iconText, { color: theme.text3 }]}>💬 {opinion._count.comments}</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={[styles.debateBtn, { backgroundColor: theme.primaryLight }]}
          onPress={handleOpenDebate}
        >
          <Text style={[styles.debateBtnText, { color: theme.primaryDark }]}>Open Debate ↗</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerInfo: {
    marginLeft: 10,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '500',
  },
  time: {
    fontSize: 11,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  sentimentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  barTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  barFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 2,
  },
  centerTick: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: '#ccc',
    zIndex: 10,
  },
  sentimentText: {
    fontSize: 11,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  actionLeft: {
    flexDirection: 'row',
    gap: 16,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 13,
    fontWeight: '500',
  },
  debateBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  debateBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
