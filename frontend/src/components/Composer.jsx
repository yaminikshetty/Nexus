import React, { useState } from 'react'
import { useNexusStore } from '../store/nexusStore'
import Avatar from './Avatar'
import { timeAgo } from '../utils/helpers'

export default function Composer() {
  const { composerOpen, setComposerOpen, addOpinion, currentUser } = useNexusStore()
  const [content, setContent] = useState('')
  const [topic, setTopic] = useState('General')

  const TOPICS = ['AI Policy', 'Tech', 'Politics', 'Climate', 'Economy', 'Culture', 'General']

  if (!composerOpen) return null

  const handleSubmit = () => {
    if (content.length < 10) return alert('Opinion must be at least 10 characters.')
    
    // Create new opinion
    const newOpinion = {
      id: `op-${Date.now()}`,
      content,
      topicTag: topic,
      sentimentScore: (Math.random() * 2) - 1, // random for mock
      sentimentLabel: 'Neutral', // mock
      upvotes: 0,
      createdAt: new Date().toISOString(),
      user: currentUser,
      _count: { comments: 0 }
    }
    
    addOpinion(newOpinion)
    setContent('')
    setComposerOpen(false)
  }

  return (
    <div className="card p-4 mb-4 animate-fade-in border-t-4" style={{ borderTopColor: 'var(--primary)' }}>
      <div className="flex gap-3 mb-3">
        <Avatar user={currentUser} />
        <textarea
          className="nx-input"
          placeholder="What's your controversial opinion?"
          rows={3}
          value={content}
          onChange={e => setContent(e.target.value)}
          autoFocus
        />
      </div>
      <div className="flex items-center justify-between pl-11">
        <select 
          className="nx-input py-1 px-2 text-xs w-32 bg-surface2 border-transparent"
          value={topic}
          onChange={e => setTopic(e.target.value)}
        >
          {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => setComposerOpen(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit}>Post</button>
        </div>
      </div>
    </div>
  )
}
