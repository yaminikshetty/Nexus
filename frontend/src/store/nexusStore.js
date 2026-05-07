import { create } from 'zustand'
import axios from 'axios'

// Setup axios
const api = axios.create({
  baseURL: '/api',
  withCredentials: true
});

let wsConnection = null;

export const useNexusStore = create((set, get) => ({
  // Auth
  currentUser: null,
  accessToken: null,
  
  // Feed
  opinions: [],
  activeOpinionId: null,
  expandedComments: {},
  comments: {},
  feedTab: 'all',
  liveUserCount: 0,

  // Right panel
  rightTab: 'trending',
  debateRoom: null,
  debateSide: 'WATCHING',

  // Composer
  composerOpen: false,

  // Nav
  activeNav: 'feed',

  // Trending
  trending: [],

  // Stats panel data
  stats: {
    totalOpinions: 0,
    activeDebates: 0,
    liveUsers: 0,
    avgSentiment: 0,
    sentimentHistory: Array.from({ length: 12 }, (_, i) => ({
      hour: `${(Date.now() - (11 - i) * 3600000)}`,
      label: `${i * 2}:00`,
      positive: 50,
      negative: 50,
    }))
  },

  // Actions
  login: async (username, password) => {
    try {
      const res = await api.post('/auth/login', { email: `${username}@nexus.com`, password });
      
      const { user, accessToken } = res.data;
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      set({ currentUser: user, accessToken });
      
      get().fetchFeed();
      get().fetchTrending();
    } catch (err) {
      console.error('Login failed', err);
      throw err;
    }
  },

  register: async (username, password) => {
    try {
      const res = await api.post('/auth/register', { 
        email: `${username}@nexus.com`, 
        username, 
        password 
      });
      
      const { user, accessToken } = res.data;
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      set({ currentUser: user, accessToken });
      
      get().fetchFeed();
      get().fetchTrending();
    } catch (err) {
      console.error('Registration failed', err);
      throw err;
    }
  },

  fetchLiveUsers: async () => {
    try {
      const res = await api.get('/auth/live-users');
      set((s) => ({
        liveUserCount: res.data.liveUserCount,
        stats: { ...s.stats, liveUsers: res.data.liveUserCount }
      }));
    } catch (err) {
      console.error('Failed to fetch live users', err);
    }
  },

  fetchFeed: async () => {
    try {
      const res = await api.get('/opinions/feed');
      set((s) => ({
        opinions: res.data.opinions,
        stats: { ...s.stats, totalOpinions: res.data.opinions.length } // simplified for demo
      }));
    } catch (err) {
      console.error('Failed to fetch feed', err);
    }
  },

  fetchTrending: async () => {
    try {
      const res = await api.get('/opinions/meta/trending');
      set({ trending: res.data });
    } catch (err) {
      console.error('Failed to fetch trending', err);
    }
  },

  addOpinion: async (opinionData) => {
    try {
      const res = await api.post('/opinions', opinionData);
      set((s) => ({
        opinions: [res.data, ...s.opinions],
        composerOpen: false
      }));
      get().fetchTrending(); // refresh trending
    } catch (err) {
      console.error('Failed to post opinion', err);
    }
  },

  upvoteOpinion: async (id) => {
    try {
      const res = await api.post(`/opinions/${id}/upvote`);
      set((s) => ({
        opinions: s.opinions.map(o => o.id === id ? { ...o, upvotes: res.data.upvotes } : o)
      }));
    } catch (err) {
      console.error('Failed to upvote opinion', err);
    }
  },

  fetchComments: async (opinionId) => {
    try {
      const res = await api.get(`/comments/opinions/${opinionId}/comments`);
      set((s) => ({
        comments: { ...s.comments, [opinionId]: res.data }
      }));
    } catch (err) {
      console.error('Failed to fetch comments', err);
    }
  },

  toggleComments: (opinionId) => {
    const isExpanding = !get().expandedComments[opinionId];
    if (isExpanding) {
      get().fetchComments(opinionId);
    }
    set((s) => ({
      expandedComments: { ...s.expandedComments, [opinionId]: isExpanding }
    }));
  },

  addComment: async (opinionId, content) => {
    try {
      const res = await api.post(`/comments/opinions/${opinionId}/comments`, { content });
      set((s) => {
        const existing = s.comments[opinionId] || [];
        return {
          comments: { ...s.comments, [opinionId]: [...existing, res.data] },
          opinions: s.opinions.map(o =>
            o.id === opinionId ? { ...o, _count: { ...o._count, comments: o._count.comments + 1 } } : o
          )
        };
      });
    } catch (err) {
      console.error('Failed to post comment', err);
    }
  },

  setActiveOpinion: (id) => set({ activeOpinionId: id, rightTab: 'debate' }),
  setFeedTab: (tab) => set({ feedTab: tab }),
  setRightTab: (tab) => set({ rightTab: tab }),
  setActiveNav: (nav) => set({ activeNav: nav }),
  setComposerOpen: (v) => set({ composerOpen: v }),
  setDebateSide: (side) => set({ debateSide: side }),

  openDebate: async (opinionId) => {
    const opinion = get().opinions.find(o => o.id === opinionId);
    if (!opinion) return;

    try {
      // 1. Create or get debate room
      let room;
      try {
        const res = await api.post('/debates', { opinionId, title: `${opinion.topicTag} Debate` });
        room = res.data;
      } catch (err) {
        // if creation fails, maybe it exists? try fetching active debates
        const res = await api.get('/debates');
        room = res.data.find(r => r.opinionId === opinionId);
        if (!room) throw new Error("Could not create or find debate room");
        // fetch full room details
        const roomDetails = await api.get(`/debates/${room.id}`);
        room = roomDetails.data;
      }

      set({
        rightTab: 'debate',
        debateRoom: {
          id: room.id,
          opinionId,
          pinnedOpinion: opinion,
          title: room.title,
          isLive: room.isLive,
          watcherCount: room.watcherCount,
          messages: room.messages || []
        }
      });

      // 2. Connect WebSocket
      if (wsConnection) {
        wsConnection.close();
      }

      const wsUrl = `ws://${window.location.host}/ws/debates`;
      wsConnection = new WebSocket(wsUrl);

      wsConnection.onopen = () => {
        wsConnection.send(JSON.stringify({
          type: 'join_room',
          roomId: room.id,
          token: get().accessToken,
          side: get().debateSide
        }));
      };

      wsConnection.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'room_joined') {
          set((s) => ({
            debateRoom: { ...s.debateRoom, messages: data.recentMessages || [] }
          }));
        } else if (data.type === 'new_message') {
          set((s) => ({
            debateRoom: { ...s.debateRoom, messages: [...s.debateRoom.messages, data] }
          }));
        } else if (data.type === 'user_count_update') {
          set((s) => ({
            debateRoom: { ...s.debateRoom, watcherCount: data.count }
          }));
        }
      };

    } catch (err) {
      console.error('Failed to open debate', err);
    }
  },

  sendDebateMessage: (content) => {
    if (!wsConnection || wsConnection.readyState !== WebSocket.OPEN) return;
    
    wsConnection.send(JSON.stringify({
      type: 'send_message',
      content,
      side: get().debateSide
    }));
  }
}));
