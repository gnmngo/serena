'use client'

import { useState, useEffect } from 'react'
import { Bell, Check } from 'lucide-react'
import { createClient } from '../../lib/supabase/client'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'

export function AdminNotifications() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  
  useEffect(() => {
    const fetchNotifs = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from('admin_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      
      if (data) {
        setNotifications(data)
        setUnreadCount(data.filter(n => !n.is_read).length)
      }
    }
    fetchNotifs()
  }, [])

  const markAsRead = async (id) => {
    const supabase = createClient()
    await supabase.from('admin_notifications').update({ is_read: true }).eq('id', id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="relative p-2 text-gray-500 hover:text-primary hover:bg-gray-100 rounded-full transition-colors focus:outline-none">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0 rounded-xl overflow-hidden shadow-xl border-gray-200">
        <DropdownMenuLabel className="p-4 bg-gray-50 flex items-center justify-between border-b border-gray-100">
          <span className="font-bold text-gray-900">Notifications</span>
          {unreadCount > 0 && <span className="text-xs bg-primary text-white px-2 py-0.5 rounded-full">{unreadCount} New</span>}
        </DropdownMenuLabel>
        
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No notifications.</div>
          ) : (
            notifications.map(notif => (
              <div key={notif.id} className={`p-4 border-b border-gray-50 text-sm flex gap-3 ${notif.is_read ? 'opacity-60' : 'bg-blue-50/30'}`}>
                <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${notif.priority === 'high' ? 'bg-red-500' : 'bg-primary'}`}></div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 mb-0.5">{notif.title}</p>
                  <p className="text-gray-500 text-xs line-clamp-2">{notif.description}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">{new Date(notif.created_at).toLocaleDateString()}</span>
                    {!notif.is_read && (
                      <button onClick={() => markAsRead(notif.id)} className="text-[10px] text-primary hover:underline flex items-center gap-1">
                        <Check className="w-3 h-3" /> Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
