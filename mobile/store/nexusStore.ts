import { create } from 'zustand';

// ─── Mock seed data ─────────────────────────────────────────────
const MOCK_USERS = [
  { id: 'u1', username: 'alex_chen', avatarColor: '#7F77DD', avatarInitials: 'AC' },
  { id: 'u2', username: 'priya_m',   avatarColor: '#1D9E75', avatarInitials: 'PM' },
  { id: 'u3', username: 'tomjones',  avatarColor: '#D85A30', avatarInitials: 'TJ' },
  { id: 'u4', username: 'sara_k',    avatarColor: '#BA7517', avatarInitials: 'SK' },
  { id: 'u5', username: 'devraj',    avatarColor: '#4A90D9', avatarInitials: 'DR' },
];

const MOCK_OPINIONS = [
  {
    id: 'op1', content: 'AI regulation must be global — fragmented national policies will create regulatory arbitrage and push development to the least-restrictive jurisdictions, ultimately harming everyone.',
    topicTag: 'AI Policy', sentimentScore: -0.72, sentimentLabel: 'Negative',
    upvotes: 142, createdAt: new Date(Date.now() - 1800000).toISOString(),
    user: MOCK_USERS[0], _count: { comments: 18 }
  },
  {
    id: 'op2', content: 'Open source LLMs are the single most democratizing technology of our generation. Restricting them to closed commercial APIs would be catastrophic for the global south.',
    topicTag: 'Open Source', sentimentScore: 0.65, sentimentLabel: 'Positive',
    upvotes: 89, createdAt: new Date(Date.now() - 3600000).toISOString(),
    user: MOCK_USERS[1], _count: { comments: 7 }
  },
  {
    id: 'op3', content: 'The 4-day work week data from Iceland and Belgium is unambiguous: productivity stays flat or improves while mental health outcomes improve dramatically. Resistance is purely ideological.',
    topicTag: 'Work Culture', sentimentScore: 0.48, sentimentLabel: 'Positive',
    upvotes: 217, createdAt: new Date(Date.now() - 7200000).toISOString(),
    user: MOCK_USERS[2], _count: { comments: 31 }
  },
];

const MOCK_TRENDING = [
  { topic: 'AI Policy',    count: 342, avgSentiment: -0.31 },
  { topic: 'Open Source',  count: 218, avgSentiment:  0.52 },
  { topic: 'Work Culture', count: 197, avgSentiment:  0.38 },
];

const MOCK_ROOM = {
  id: 'room1',
  title: 'Global AI Regulation Debate',
  isLive: true,
  watcherCount: 47,
  opinionId: 'op1',
  pinnedOpinion: MOCK_OPINIONS[0],
  messages: [
    { id: 'm1', content: 'The EU AI Act is a good starting point but enforcement mechanisms are completely toothless outside the EU.', side: 'FOR', logicScore: 0.82, toxicityScore: 0.04, createdAt: new Date(Date.now()-600000).toISOString(), user: MOCK_USERS[0] },
    { id: 'm2', content: 'National sovereignty matters. Countries should decide their own AI policies based on their values and economic priorities.', side: 'AGAINST', logicScore: 0.71, toxicityScore: 0.06, createdAt: new Date(Date.now()-480000).toISOString(), user: MOCK_USERS[1] },
    { id: 'm3', content: 'Just watching this unfold. Both sides have valid points.', side: 'WATCHING', logicScore: 0.45, toxicityScore: 0.02, createdAt: new Date(Date.now()-240000).toISOString(), user: MOCK_USERS[2] },
  ]
};

export const useNexusStore = create((set: any, get: any) => ({
  currentUser: { id: 'u-me', username: 'you', avatarColor: '#8B5CF6', avatarInitials: 'YO' },
  opinions: MOCK_OPINIONS,
  trending: MOCK_TRENDING,
  activeRoom: MOCK_ROOM,
  
  upvoteOpinion: (id: string) => set((s: any) => ({
    opinions: s.opinions.map((o: any) => o.id === id ? { ...o, upvotes: o.upvotes + 1 } : o)
  })),

  sendDebateMessage: (content: string, side: string) => {
    const { currentUser, activeRoom } = get();
    const msg = {
      id: `m-${Date.now()}`,
      content,
      side,
      logicScore: parseFloat((Math.random() * 0.4 + 0.55).toFixed(2)),
      toxicityScore: parseFloat((Math.random() * 0.15).toFixed(2)),
      createdAt: new Date().toISOString(),
      user: currentUser,
    };
    set((s: any) => ({
      activeRoom: { ...s.activeRoom, messages: [...s.activeRoom.messages, msg] }
    }));
  },
  
  setActiveRoom: (opinionId: string) => {
    const opinion = get().opinions.find((o: any) => o.id === opinionId);
    if (!opinion) return;
    set({
      activeRoom: {
        ...get().activeRoom,
        opinionId,
        pinnedOpinion: opinion,
        title: `${opinion.topicTag} Debate`,
        watcherCount: Math.floor(Math.random() * 80) + 10,
      }
    });
  }
}));
