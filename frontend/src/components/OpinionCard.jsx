import React from 'react'
import { useNexusStore } from '../store/nexusStore'
import Avatar from './Avatar'
import CommentsList from './CommentsList'
import { timeAgo, sentimentColor, sentimentWidth } from '../utils/helpers'

export default function OpinionCard({ opinion }) {
  const { 
    activeOpinionId, setActiveOpinion, 
    expandedComments, toggleComments, 
    openDebate, upvoteOpinion 
  } = useNexusStore()

  const isActive = activeOpinionId === opinion.id
  const isExpanded = expandedComments[opinion.id]

  const handleCardClick = (e) => {
    // Prevent triggering active state if clicking a button
    if (e.target.closest('button')) return
    setActiveOpinion(opinion.id)
  }

  return (
    <div 
      className={`card p-4 mb-4 cursor-pointer animate-fade-in ${isActive ? 'active' : ''}`}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3 items-center">
          <Avatar user={opinion.user} />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-text1">{opinion.user.username}</span>
              <span className="topic-pill">{opinion.topicTag}</span>
            </div>
            <span className="text-[11px] text-text3">{timeAgo(opinion.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <p className="text-[13px] leading-[1.6] text-text1 mb-4">
        {opinion.content}
      </p>

      {/* Sentiment */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex-1 max-w-[200px] sentiment-bar-track relative">
          <div 
            className="sentiment-bar-fill absolute top-0"
            style={{ 
              width: sentimentWidth(opinion.sentimentScore),
              backgroundColor: sentimentColor(opinion.sentimentLabel),
              left: opinion.sentimentScore < 0 ? 'auto' : '50%',
              right: opinion.sentimentScore < 0 ? '50%' : 'auto',
              transformOrigin: opinion.sentimentScore < 0 ? 'right' : 'left'
            }}
          />
          {/* Center tick */}
          <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-border z-10" />
        </div>
        <div className="text-[11px] font-medium flex gap-1">
          <span style={{ color: sentimentColor(opinion.sentimentLabel) }}>
            {opinion.sentimentScore > 0 ? '+' : ''}{opinion.sentimentScore.toFixed(2)}
          </span>
          <span className="text-text3">({opinion.sentimentLabel})</span>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex items-center justify-between border-t border-border pt-3">
        <div className="flex gap-4">
          <button 
            className="btn-icon" 
            onClick={() => upvoteOpinion(opinion.id)}
            title="Upvote"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
            <span className="font-medium">{opinion.upvotes}</span>
          </button>
          
          <button 
            className={`btn-icon ${isExpanded ? 'text-primary' : ''}`}
            onClick={() => toggleComments(opinion.id)}
            title="Comments"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span className="font-medium">{opinion._count.comments}</span>
          </button>
        </div>

        <button 
          className="btn-ghost"
          onClick={() => openDebate(opinion.id)}
        >
          Open Debate ↗
        </button>
      </div>

      {/* Comments Section */}
      {isExpanded && <CommentsList opinionId={opinion.id} />}
    </div>
  )
}
