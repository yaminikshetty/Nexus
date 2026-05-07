import React, { useState } from 'react'
import { useNexusStore } from '../store/nexusStore'
import Avatar from './Avatar'
import { timeAgo } from '../utils/helpers'

export default function CommentsList({ opinionId }) {
  const { comments, addComment, currentUser, openDebate } = useNexusStore()
  const [newComment, setNewComment] = useState('')
  
  const opinionComments = comments[opinionId] || []

  const handlePost = () => {
    if (!newComment.trim()) return
    const commentObj = {
      id: `c-${Date.now()}`,
      content: newComment.trim(),
      upvotes: 0,
      createdAt: new Date().toISOString(),
      user: currentUser
    }
    addComment(opinionId, commentObj)
    setNewComment('')
  }

  return (
    <div className="mt-4 pt-4 border-t border-border animate-slide-down">
      {/* Input */}
      <div className="flex gap-3 mb-4">
        <Avatar user={currentUser} size="sm" />
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            className="nx-input py-1.5 text-xs"
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handlePost()}
          />
          <button 
            className="btn-primary py-1.5 px-3 text-xs"
            onClick={handlePost}
            disabled={!newComment.trim()}
          >
            Reply
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex flex-col gap-4 max-h-[220px] overflow-y-auto pr-2">
        {opinionComments.length === 0 ? (
          <div className="text-center text-text3 text-xs py-4">No comments yet.</div>
        ) : (
          opinionComments.map(comment => (
            <div key={comment.id} className="flex gap-3">
              <Avatar user={comment.user} size="sm" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-xs text-text1">{comment.user.username}</span>
                  <span className="text-[10px] text-text3">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="text-xs text-text2 leading-relaxed mb-1.5">
                  {comment.content}
                </p>
                <div className="flex items-center gap-4 text-text3 text-[11px] font-medium">
                  <button className="hover:text-primary transition-colors">↑ {comment.upvotes}</button>
                  <button className="hover:text-primary transition-colors">Reply</button>
                  <button 
                    className="hover:text-primary transition-colors ml-auto text-primary"
                    onClick={() => openDebate(opinionId)}
                  >
                    Open Debate ↗
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
