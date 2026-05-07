import React, { useState, useEffect, useRef } from 'react'
import { useNexusStore } from '../store/nexusStore'
import Avatar from './Avatar'
import { timeAgo, scoreColor } from '../utils/helpers'

export default function DebateRoom() {
  const { debateRoom, sendDebateMessage, debateSide, setDebateSide } = useNexusStore()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [debateRoom?.messages])

  if (!debateRoom) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-text3 p-6 text-center">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-4">
          <path d="M17 6.1H3" />
          <path d="M21 12.1H3" />
          <path d="M15.1 18H3" />
        </svg>
        <p>Select an opinion or click "Open Debate" to join a live room.</p>
      </div>
    )
  }

  const handleSend = () => {
    if (!input.trim()) return
    sendDebateMessage(input.trim())
    setInput('')
  }

  return (
    <div className="h-full flex flex-col bg-surface rounded-panel border border-border overflow-hidden animate-fade-in shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-border bg-surface2 flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-text1 truncate">{debateRoom.title}</h3>
            {debateRoom.isLive && (
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-positive bg-[#d1f5e9] px-2 py-0.5 rounded">
                <div className="w-1.5 h-1.5 rounded-full bg-positive live-dot" />
                Live
              </span>
            )}
          </div>
          <div className="text-[11px] text-text2 flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            {debateRoom.watcherCount} watching
          </div>
        </div>
        <span className="text-[10px] font-semibold text-primary bg-primary-light px-2 py-1 rounded border border-[#AFA9EC]">Open room</span>
      </div>

      {/* Pinned Opinion */}
      <div className="pinned-strip shrink-0 border-b border-border">
        <div className="text-[10px] font-semibold text-amber uppercase mb-1 flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
          Pinned Opinion
        </div>
        <p className="line-clamp-3">{debateRoom.pinnedOpinion?.content}</p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-surface relative">
        {debateRoom.messages.map((msg) => (
          <div key={msg.id} className="flex gap-3 animate-slide-down">
            <Avatar user={msg.user} size="sm" />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs text-text1 truncate max-w-[100px]">{msg.user.username}</span>
                  <span className={`side-badge ${msg.side}`}>{msg.side}</span>
                </div>
                <span className="text-[10px] text-text3 shrink-0">{timeAgo(msg.createdAt)}</span>
              </div>
              
              <p className="text-xs text-text1 mb-1.5 break-words bg-surface2 p-2.5 rounded-r-lg rounded-bl-lg border border-border">
                {msg.content}
              </p>
              
              {/* AI Scores */}
              <div className="flex gap-2">
                <div className={`score-chip ${msg.logicScore > 0.6 ? 'logic' : ''}`} style={{ color: scoreColor(msg.logicScore) }}>
                  L: {msg.logicScore.toFixed(2)}
                </div>
                <div className={`score-chip ${msg.toxicityScore < 0.2 ? 'toxic-ok' : 'toxic'}`} style={{ color: scoreColor(msg.toxicityScore, true) }}>
                  T: {msg.toxicityScore.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-surface2 border-t border-border shrink-0">
        <div className="flex justify-between mb-2">
          <div className="text-[10px] font-medium text-text2 uppercase">Joining as:</div>
          <div className="flex gap-1">
            {['FOR', 'AGAINST', 'WATCHING'].map(side => (
              <button
                key={side}
                onClick={() => setDebateSide(side)}
                className={`text-[10px] px-2 py-0.5 rounded font-semibold transition-colors ${debateSide === side ? `side-badge ${side}` : 'text-text3 hover:bg-surface3'}`}
              >
                {side}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            className="nx-input py-2 text-xs"
            placeholder="Type your message..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button 
            className="btn-primary py-2 px-3 flex items-center justify-center shrink-0"
            onClick={handleSend}
            disabled={!input.trim()}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    </div>
  )
}
