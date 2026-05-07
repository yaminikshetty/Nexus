import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useNexusStore } from './store/nexusStore'
import LeftSidebar from './components/LeftSidebar'
import RightPanel from './components/RightPanel'
import Composer from './components/Composer'
import OpinionCard from './components/OpinionCard'
import Login from './components/Login'
import Register from './components/Register'

function Feed() {
  const { opinions, feedTab, setFeedTab, liveUserCount } = useNexusStore()

  return (
    <div className="flex-1 max-w-[640px] w-full mx-auto flex flex-col h-screen overflow-hidden">
      {/* Topbar */}
      <div className="h-[64px] shrink-0 border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-6">
        <div className="flex gap-6 h-full pt-4">
          {['all', 'foryou', 'following'].map(tab => (
            <button
              key={tab}
              onClick={() => setFeedTab(tab)}
              className={`text-[13px] font-medium capitalize pb-4 border-b-2 transition-colors ${
                feedTab === tab 
                  ? 'border-primary text-text1' 
                  : 'border-transparent text-text3 hover:text-text2'
              }`}
            >
              {tab === 'all' ? 'All' : tab === 'foryou' ? 'For You' : 'Following'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-primary bg-primary-light px-2.5 py-1 rounded-full border border-[#AFA9EC]">
          <div className="w-1.5 h-1.5 rounded-full bg-primary live-dot" />
          {liveUserCount.toLocaleString()} Live
        </div>
      </div>

      {/* Main Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-6 pb-24 scroll-smooth">
        <Composer />
        
        <div className="flex flex-col">
          {opinions.length === 0 ? (
             <div className="text-center text-text3 py-16 flex flex-col items-center">
               <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-4 opacity-50">
                 <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
               </svg>
               <h3 className="text-lg font-medium text-text2 mb-1">It's quiet here</h3>
               <p className="text-sm">Be the first to post a controversial opinion.</p>
             </div>
          ) : (
            opinions.map(opinion => (
              <OpinionCard key={opinion.id} opinion={opinion} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function MainLayout() {
  const { currentUser, fetchLiveUsers } = useNexusStore()

  React.useEffect(() => {
    let interval;
    if (currentUser) {
      fetchLiveUsers();
      interval = setInterval(fetchLiveUsers, 5000);
    }
    return () => clearInterval(interval);
  }, [currentUser, fetchLiveUsers]);

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen flex max-w-[1440px] mx-auto">
      <LeftSidebar />
      <Feed />
      <RightPanel />
    </div>
  )
}

export default function App() {
  const { currentUser } = useNexusStore()

  return (
    <Routes>
      <Route path="/login" element={currentUser ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={currentUser ? <Navigate to="/" replace /> : <Register />} />
      <Route path="/*" element={<MainLayout />} />
    </Routes>
  )
}
