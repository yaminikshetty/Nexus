import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useNexusStore } from '../store/nexusStore'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useNexusStore()
  
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Requirements
  const reqs = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password)
  }
  const meetsAll = reqs.length && reqs.upper && reqs.number && reqs.special;
  
  const generateStrongPassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let pass = "";
    // Ensure at least one of each required type
    pass += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];
    pass += "0123456789"[Math.floor(Math.random() * 10)];
    pass += "!@#$%^&*"[Math.floor(Math.random() * 8)];
    
    // Fill the rest up to 16 chars
    for (let i = 0; i < 13; i++) {
      pass += chars[Math.floor(Math.random() * chars.length)];
    }
    
    // Shuffle the string
    pass = pass.split('').sort(() => 0.5 - Math.random()).join('');
    
    setPassword(pass);
    setConfirmPassword(pass);
    setError('');
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    
    if (!meetsAll) {
      setError('Please meet all password requirements.');
      return;
    }
    
    setIsSubmitting(true)
    try {
      await register(username.trim(), password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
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
          <h1 className="text-xl font-semibold text-text1 mb-2">Create an account</h1>
          <p className="text-sm text-text2">Join the conversation and share your opinions.</p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-negative/10 border border-negative/20 text-negative text-sm rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-text2 uppercase tracking-wider mb-1.5">Username</label>
            <input 
              type="text" 
              className="nx-input py-2.5" 
              placeholder="e.g. alex_chen"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          
          <div>
            <div className="flex justify-between items-end mb-1.5">
              <label className="block text-xs font-semibold text-text2 uppercase tracking-wider">Password</label>
              <button 
                type="button" 
                onClick={generateStrongPassword}
                className="text-[10px] text-primary hover:underline font-semibold"
              >
                Suggest Strong Password
              </button>
            </div>
            <input 
              type="text" 
              className="nx-input py-2.5 font-mono text-sm" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              autoComplete="new-password"
            />
            
            {/* Password Requirements Checklist */}
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-medium">
              <div className={`flex items-center gap-1.5 ${reqs.length ? 'text-positive' : 'text-text3'}`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                8+ characters
              </div>
              <div className={`flex items-center gap-1.5 ${reqs.upper ? 'text-positive' : 'text-text3'}`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                1 uppercase letter
              </div>
              <div className={`flex items-center gap-1.5 ${reqs.number ? 'text-positive' : 'text-text3'}`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                1 number
              </div>
              <div className={`flex items-center gap-1.5 ${reqs.special ? 'text-positive' : 'text-text3'}`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                1 special char (!@#)
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-text2 uppercase tracking-wider mb-1.5">Confirm Password</label>
            <input 
              type="password" 
              className="nx-input py-2.5 font-mono text-sm" 
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary w-full py-3 mt-2 text-sm shadow-md flex justify-center items-center gap-2"
            disabled={!username.trim() || !password.trim() || !meetsAll || password !== confirmPassword || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Registering...
              </>
            ) : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-text3">
          Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign In</Link>
        </div>
      </div>
    </div>
  )
}
