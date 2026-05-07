import React from 'react'
import { useNexusStore } from '../store/nexusStore'
import DebateRoom from './DebateRoom'

function TrendingPanel() {
  const { trending } = useNexusStore()
  return (
    <div className="p-4 bg-surface rounded-panel border border-border h-full overflow-y-auto">
      <h3 className="font-semibold text-text1 mb-4 flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
        Trending Topics
      </h3>
      <div className="flex flex-col gap-4">
        {trending.map((t, i) => (
          <div key={t.topic} className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="w-6 text-center text-text3 font-bold text-sm">#{i+1}</div>
            <div className="flex-1">
              <div className="font-medium text-text1 text-sm">{t.topic}</div>
              <div className="text-[11px] text-text2">{t.count.toLocaleString()} opinions</div>
            </div>
            <div className="text-[11px] font-medium" style={{ color: t.avgSentiment > 0 ? 'var(--positive)' : 'var(--negative)' }}>
              {t.avgSentiment > 0 ? '+' : ''}{t.avgSentiment.toFixed(2)} avg
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatsPanel() {
  const { stats } = useNexusStore()
  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="grid grid-cols-2 gap-3">
        <div className="stat-card">
          <span className="stat-label">Total Opinions</span>
          <span className="stat-value">{stats.totalOpinions.toLocaleString()}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Live Users</span>
          <span className="stat-value flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-positive live-dot" />
            {stats.liveUsers.toLocaleString()}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Debates</span>
          <span className="stat-value text-primary">{stats.activeDebates}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Platform Sentiment</span>
          <span className="stat-value" style={{ color: stats.avgSentiment > 0 ? 'var(--positive)' : 'var(--negative)' }}>
            {stats.avgSentiment > 0 ? '+' : ''}{stats.avgSentiment.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="stat-card flex-1">
        <span className="stat-label mb-4">Sentiment Over Time (12h)</span>
        <div className="flex-1 flex items-end justify-between gap-1 pt-4 border-b border-border relative">
          {stats.sentimentHistory.map((pt, i) => (
            <div key={i} className="flex-1 flex flex-col justify-end gap-1 items-center h-full group">
              <div 
                className="w-full bg-positive rounded-t-sm transition-all group-hover:opacity-80" 
                style={{ height: `${pt.positive}%` }}
                title={`Positive: ${Math.round(pt.positive)}%`}
              />
              <div 
                className="w-full bg-negative rounded-b-sm transition-all group-hover:opacity-80" 
                style={{ height: `${pt.negative}%` }}
                title={`Negative: ${Math.round(pt.negative)}%`}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[9px] text-text3 mt-1">
          <span>{stats.sentimentHistory[0].label}</span>
          <span>Now</span>
        </div>
      </div>
    </div>
  )
}

export default function RightPanel() {
  const { rightTab, setRightTab } = useNexusStore()

  return (
    <div className="w-[320px] shrink-0 h-screen sticky top-0 py-6 pr-6 flex flex-col gap-4">
      {/* Tabs */}
      <div className="tab-bar shrink-0">
        <button 
          className={`tab-btn ${rightTab === 'debate' ? 'active' : ''}`}
          onClick={() => setRightTab('debate')}
        >
          Debate Room
        </button>
        <button 
          className={`tab-btn ${rightTab === 'trending' ? 'active' : ''}`}
          onClick={() => setRightTab('trending')}
        >
          Trending
        </button>
        <button 
          className={`tab-btn ${rightTab === 'stats' ? 'active' : ''}`}
          onClick={() => setRightTab('stats')}
        >
          Stats
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-hidden pb-[1px]">
        {rightTab === 'debate' && <DebateRoom />}
        {rightTab === 'trending' && <TrendingPanel />}
        {rightTab === 'stats' && <StatsPanel />}
      </div>
    </div>
  )
}
