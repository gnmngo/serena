'use client'

import { useEffect } from 'react'
import { AlertCircle, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service like Sentry
    console.error('Global Error Boundary Caught:', error)
  }, [error])

  return (
    <html>
      <body>
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center border border-gray-100">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-500 mb-8 text-sm">
              We encountered an unexpected error. Our team has been notified.
            </p>
            <div className="space-y-3">
              <Button onClick={() => reset()} className="w-full h-12 flex items-center justify-center gap-2">
                <RotateCcw className="w-4 h-4" /> Try Again
              </Button>
              <Button variant="outline" onClick={() => window.location.href = '/'} className="w-full h-12">
                Return to Homepage
              </Button>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-8 text-left bg-gray-50 p-4 rounded-lg overflow-auto border border-gray-200">
                <p className="text-xs text-red-600 font-mono font-bold mb-2">{error.message}</p>
                <pre className="text-[10px] text-gray-600 font-mono">{error.stack}</pre>
              </div>
            )}
          </div>
        </div>
      </body>
    </html>
  )
}
