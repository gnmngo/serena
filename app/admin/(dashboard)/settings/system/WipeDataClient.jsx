'use client'
import { useState } from 'react'
import { Trash2, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { wipeDemoData } from '@/actions/wipe'
import { toast } from 'sonner'

export function WipeDataClient() {
  const [wiping, setWiping] = useState(false)

  const handleWipe = async () => {
    if (!confirm('WARNING: This will permanently delete all content (projects, announcements, documents, media) except settings and users. Are you absolutely sure?')) return
    
    // Double confirmation
    const text = prompt('Type WIPE to confirm:')
    if (text !== 'WIPE') return
    
    setWiping(true)
    const res = await wipeDemoData()
    if (res.success) {
      toast.success('Demo data wiped successfully.')
      window.location.reload()
    } else {
      toast.error(res.error)
    }
    setWiping(false)
  }

  return (
    <Button 
      variant="destructive" 
      onClick={handleWipe} 
      disabled={wiping}
      className="w-full flex items-center justify-center gap-2"
    >
      {wiping ? <AlertTriangle className="w-4 h-4 animate-pulse" /> : <Trash2 className="w-4 h-4" />}
      {wiping ? 'Wiping Data...' : 'Wipe All Demo Data'}
    </Button>
  )
}
