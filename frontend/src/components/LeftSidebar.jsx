import React from 'react'
import { useNexusStore } from '../store/nexusStore'
import Avatar from './Avatar'

export default function LeftSidebar() {
  const { activeNav, setActiveNav, setComposerOpen, currentUser } = useNexusStore()

  const navItems = [
    { id: 'feed', label: 'Feed', icon: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/> },
    { id: 'trending', label: 'Trending', icon: <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/> },
    { id: 'debates', label: 'My Debates', icon: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/> },
    { id: 'profile', label: 'Profile', icon: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></> }
  ]

  return (
    <div className="w-[196px] shrink-0 h-screen sticky top-0 py-6 flex flex-col bg-surface2 border-r border-border pl-6 pr-4">
      {/* Logo */}
      <div className="flex items-center gap-1 mb-8 pl-2 select-none cursor-pointer">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-primary">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <div className="text-[20px]">
          <span className="font-semibold text-[#1A1A1A]">Nex</span>
          <span className="font-medium text-[#7F77DD]">us</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(item => (
          <div 
            key={item.id}
            className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
            onClick={() => setActiveNav(item.id)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {item.icon}
            </svg>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>

      {/* Bottom Area */}
      <div className="mt-auto flex flex-col gap-4">
        <div className="flex items-center gap-3 px-2 py-2 hover:bg-surface rounded-lg cursor-pointer transition-colors border border-transparent hover:border-border shadow-sm">
          <Avatar user={currentUser} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-text1 truncate">{currentUser.username}</div>
            <div className="text-[10px] text-text3">View profile</div>
          </div>
        </div>

        <button 
          className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
          onClick={() => setComposerOpen(true)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Post Opinion
        </button>
      </div>
    </div>
  )
}
