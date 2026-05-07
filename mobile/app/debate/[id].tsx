import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNexusStore } from '../../store/nexusStore';
import { Colors } from '../../constants/Colors';
import Avatar from '../../components/Avatar';
import { timeAgo, scoreColor } from '../../utils/helpers';

export default function DebateRoomScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const theme = Colors.light;
  
  const { activeRoom, sendDebateMessage } = useNexusStore();
  const [input, setInput] = useState('');
  const [side, setSide] = useState('WATCHING');

  if (!activeRoom || activeRoom.opinionId !== id) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.surface2 }]}>
        <Text style={{ textAlign: 'center', marginTop: 20 }}>Loading debate...</Text>
      </SafeAreaView>
    );
  }

  const handleSend = () => {
    if (!input.trim()) return;
    sendDebateMessage(input.trim(), side);
    setInput('');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.surface }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8 }}>
          <Text style={{ color: theme.primary, fontWeight: '600' }}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {activeRoom.title}
          </Text>
          <View style={[styles.liveBadge, { backgroundColor: '#d1f5e9' }]}>
            <View style={[styles.dot, { backgroundColor: theme.positive }]} />
            <Text style={[styles.liveText, { color: theme.positive }]}>LIVE</Text>
          </View>
        </View>
      </View>

      {/* Pinned Opinion */}
      <View style={styles.pinned}>
        <View style={styles.pinnedLeftBorder} />
        <Text style={styles.pinnedTitle}>PINNED OPINION</Text>
        <Text style={styles.pinnedContent} numberOfLines={3}>{activeRoom.pinnedOpinion?.content}</Text>
      </View>

      {/* Chat Area */}
      <ScrollView style={styles.chatArea} contentContainerStyle={{ padding: 16 }}>
        {activeRoom.messages.map((msg: any) => (
          <View key={msg.id} style={styles.messageRow}>
            <Avatar user={msg.user} size="sm" />
            <View style={styles.messageContent}>
              <View style={styles.messageHeader}>
                <Text style={[styles.msgUser, { color: theme.text }]}>{msg.user.username}</Text>
                <Text style={styles.msgSide}>{msg.side}</Text>
                <Text style={[styles.msgTime, { color: theme.text3 }]}>{timeAgo(msg.createdAt)}</Text>
              </View>
              <View style={[styles.msgBubble, { backgroundColor: theme.surface2, borderColor: theme.border }]}>
                <Text style={{ color: theme.text }}>{msg.content}</Text>
              </View>
              <View style={styles.scoreRow}>
                <Text style={[styles.scoreChip, { color: scoreColor(msg.logicScore, false, theme) }]}>
                  L: {msg.logicScore.toFixed(2)}
                </Text>
                <Text style={[styles.scoreChip, { color: scoreColor(msg.toxicityScore, true, theme) }]}>
                  T: {msg.toxicityScore.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Input Area */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.inputContainer, { backgroundColor: theme.surface2, borderTopColor: theme.border }]}>
          <View style={styles.sideSelector}>
            {['FOR', 'AGAINST', 'WATCHING'].map(s => (
              <TouchableOpacity key={s} onPress={() => setSide(s)}>
                <Text style={[styles.sideBtn, side === s && { color: theme.primary, fontWeight: '700' }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }]}
              placeholder="Type a message..."
              value={input}
              onChangeText={setInput}
            />
            <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.primary }]} onPress={handleSend}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
  headerTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingRight: 16 },
  title: { flex: 1, fontSize: 16, fontWeight: '700', marginRight: 8 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 10, fontWeight: '800' },
  pinned: { backgroundColor: '#fef3e0', padding: 12, position: 'relative' },
  pinnedLeftBorder: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: '#BA7517' },
  pinnedTitle: { fontSize: 10, fontWeight: '700', color: '#BA7517', marginBottom: 4 },
  pinnedContent: { fontSize: 13, color: '#6B6B6B' },
  chatArea: { flex: 1 },
  messageRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  messageContent: { flex: 1 },
  messageHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  msgUser: { fontSize: 13, fontWeight: '600' },
  msgSide: { fontSize: 10, fontWeight: '600', backgroundColor: '#e5e5e3', paddingHorizontal: 4, borderRadius: 4 },
  msgTime: { fontSize: 10, marginLeft: 'auto' },
  msgBubble: { padding: 12, borderRadius: 12, borderTopLeftRadius: 0, borderWidth: 1, marginBottom: 4 },
  scoreRow: { flexDirection: 'row', gap: 8 },
  scoreChip: { fontSize: 10, fontWeight: '600' },
  inputContainer: { padding: 12, borderTopWidth: 1, paddingBottom: 32 },
  sideSelector: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginBottom: 8 },
  sideBtn: { fontSize: 10, fontWeight: '600', color: '#9B9B9B' },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  sendBtn: { justifyContent: 'center', paddingHorizontal: 16, borderRadius: 8 },
});
