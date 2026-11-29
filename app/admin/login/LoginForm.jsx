'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Loader2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { login, requestPasswordReset } from '../../actions/auth'

export default function LoginForm({ initialError = '' }) {
  const [error, setError] = useState(initialError)
  const [notice, setNotice] = useState('')
  const [mode, setMode] = useState('login') // 'login' | 'forgot'
  const [isLoading, setIsLoading] = useState(false)

  function switchMode(next) {
    setMode(next)
    setError('')
    setNotice('')
  }

  async function onSubmit(event) {
    event.preventDefault()
    setIsLoading(true)
    setError('')
    setNotice('')

    const formData = new FormData(event.currentTarget)

    if (mode === 'forgot') {
      const result = await requestPasswordReset(formData)
      if (result?.error) setError(result.error)
      else setNotice('If that email belongs to an administrator, a reset link has been sent. Check your inbox.')
      setIsLoading(false)
      return
    }

    const result = await login(formData)
    // A successful login redirects from the server action.
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  const inputClass =
    'w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all'

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Image src="/iraya-logo.png" alt="IRAYA" width={80} height={80} className="mx-auto mb-6 object-contain" priority />
        <h2 className="text-3xl font-heading font-bold text-gray-900 mb-2">
          {mode === 'login' ? 'Administrator Portal' : 'Reset your password'}
        </h2>
        <p className="text-sm text-gray-600">
          {mode === 'login'
            ? 'Sign in to manage the IRAYA Digital Transparency Portal'
            : 'Enter your administrator email and we will send you a reset link.'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-gray-200/50 sm:rounded-xl sm:px-10 border border-border">
          <form className="space-y-6" onSubmit={onSubmit}>
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 font-medium">{error}</div>
            )}
            {notice && (
              <div className="bg-emerald-50 text-emerald-700 text-sm p-3 rounded-lg border border-emerald-100 font-medium">{notice}</div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
              <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} placeholder="admin@parsu.edu.ph" />
            </div>

            {mode === 'login' && (
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} placeholder="••••••••" />
                <div className="mt-2 text-right text-sm">
                  <button type="button" onClick={() => switchMode('forgot')} className="font-medium text-primary hover:text-primary-dark">
                    Forgot your password?
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 text-base font-bold bg-primary hover:bg-primary-dark text-white rounded-xl shadow-md transition-all"
            >
              {isLoading ? (
                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> {mode === 'login' ? 'Authenticating...' : 'Sending...'}</>
              ) : mode === 'login' ? (
                'Sign in to Dashboard'
              ) : (
                'Send reset link'
              )}
            </Button>

            {mode === 'forgot' && (
              <button type="button" onClick={() => switchMode('login')} className="flex items-center gap-1 mx-auto text-sm text-gray-600 hover:text-primary">
                <ArrowLeft className="w-4 h-4" /> Back to sign in
              </button>
            )}
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Secure login via Supabase Authentication. <br /> Access is restricted to authorized personnel only.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
