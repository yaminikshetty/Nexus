import React from 'react'
import { useNexusStore } from '../store/nexusStore'

export default function Avatar({ user, size = 'md' }) {
  const sizeClass = size === 'sm' ? 'avatar-sm' : size === 'lg' ? 'avatar-lg' : ''
  
  if (!user) return <div className={`avatar ${sizeClass}`} style={{ background: '#CCC' }}>?</div>

  return (
    <div 
      className={`avatar ${sizeClass}`}
      style={{ backgroundColor: user.avatarColor || '#7F77DD' }}
      title={user.username}
    >
      {user.avatarInitials}
    </div>
  )
}
