'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Shield, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { updatePassword } from '../../actions/auth'

export default function ResetPasswordPage() {
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(event) {
    event.preventDefault()
    setIsLoading(true)
    setError('')
    const result = await updatePassword(new FormData(event.currentTarget))
    // On success the server action redirects to the dashboard.
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-6">
          <Shield className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-heading font-bold text-gray-900 mb-2">Set a new password</h2>
        <p className="text-sm text-gray-600">Choose a password with at least 8 characters.</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl shadow-gray-200/50 sm:rounded-xl sm:px-10 border border-border">
          <form className="space-y-5" onSubmit={onSubmit}>
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-100 font-medium">{error}</div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New password</label>
              <input name="password" type="password" required minLength={8}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
              <input name="confirm" type="password" required minLength={8}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary" />
            </div>
            <Button type="submit" disabled={isLoading} className="w-full h-12 text-base font-bold">
              {isLoading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</> : 'Update password'}
            </Button>
            <div className="text-center text-sm">
              <Link href="/admin/login" className="text-primary hover:underline">Back to sign in</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
