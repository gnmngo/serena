'use client'

import { useState } from 'react'
import { Paperclip, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { submitFeedback } from '../actions/feedback'

export function FeedbackForm() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const formData = new FormData(e.currentTarget)
    const result = await submitFeedback(formData)
    
    if (result.error) {
      setError(result.error)
    } else {
      setSuccess(true)
      e.target.reset()
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="card p-8 sticky top-24 shadow-lg shadow-gray-200/50 text-center py-12">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
        <h2 className="font-heading text-2xl font-bold mb-2 text-gray-900">Feedback Submitted</h2>
        <p className="text-gray-600 mb-6">Thank you for your valuable input. The council will review it shortly.</p>
        <Button onClick={() => setSuccess(false)} variant="outline">Submit Another</Button>
      </div>
    )
  }

  return (
    <div className="card p-8 sticky top-24 shadow-lg shadow-gray-200/50">
      <h2 className="font-heading text-2xl font-bold mb-6">Submit Feedback</h2>
      
      {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">Name (Optional)</label>
            <input name="name" type="text" placeholder="Anonymous" className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">Student Number (Optional)</label>
            <input name="student_number" type="text" placeholder="202X-XXXXX" className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Category *</label>
          <select name="category" className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none bg-white transition-all">
            <option value="Academics & Evaluation">Academics & Evaluation</option>
            <option value="Facilities & Environment">Facilities & Environment</option>
            <option value="Student Events & Activities">Student Events & Activities</option>
            <option value="Financial Transparency">Financial Transparency</option>
            <option value="Other Concerns">Other Concerns</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Subject *</label>
          <input name="subject" type="text" required placeholder="Brief summary of your feedback" className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all" />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">Message *</label>
          <textarea name="message" required rows="5" placeholder="Provide detailed information..." className="w-full px-4 py-2 rounded-lg border border-border focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all resize-none"></textarea>
        </div>

        <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-dark text-white text-lg h-12 rounded-xl mt-4">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Feedback'}
        </Button>
      </form>
    </div>
  )
}
