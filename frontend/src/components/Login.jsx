import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useNexusStore } from '../store/nexusStore'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useNexusStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.')
      return;
    }

    setIsSubmitting(true)
    try {
      await login(username.trim(), password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface2 px-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-positive/10 rounded-full blur-[100px]" />

      <div className="card w-full max-w-md p-8 relative z-10 shadow-xl border-t-4" style={{ borderTopColor: 'var(--primary)' }}>
        <div className="flex items-center gap-2 justify-center mb-8">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-primary">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <div className="text-3xl">
            <span className="font-semibold text-[#1A1A1A]">Nex</span>
            <span className="font-medium text-[#7F77DD]">us</span>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-xl font-semibold text-text1 mb-2">Welcome to the debate</h1>
          <p className="text-sm text-text2">Sign in to post opinions and join live rooms.</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-negative/10 border border-negative/20 text-negative text-sm rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-text2 uppercase tracking-wider mb-1.5">Username</label>
            <input 
              type="text" 
              className="nx-input py-2.5" 
              placeholder="e.g. alex_chen"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isSubmitting}
              autoFocus
            />
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-text2 uppercase tracking-wider mb-1.5">Password</label>
            <input 
              type="password" 
              className="nx-input py-2.5 font-mono text-sm" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary w-full py-3 mt-4 text-sm shadow-md flex justify-center items-center gap-2"
            disabled={!username.trim() || !password.trim() || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Signing In...
              </>
            ) : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-text3">
          Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Register</Link>
        </div>
      </div>
    </div>
  )
}
