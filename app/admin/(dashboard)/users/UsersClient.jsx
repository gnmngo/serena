'use client'
import { useState } from 'react'
import { Plus, UserX, UserCheck, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'
import { inviteUser, disableUser, assignRole } from '../../../actions/users'
import { toast } from 'sonner' // Assume sonner or standard alert is used

export function UsersClient({ initialUsers }) {
  const [users, setUsers] = useState(initialUsers)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleInvite = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    const formData = new FormData(e.target)
    const res = await inviteUser(
      formData.get('email'),
      formData.get('role'),
      formData.get('full_name')
    )
    if (res.success) {
      toast?.success('User invited successfully!')
      setShowInviteModal(false)
      window.location.reload()
    } else {
      alert(res.error)
    }
    setIsLoading(false)
  }

  const handleToggleDisable = async (user) => {
    // Assuming ban logic is basically toggling a local state or fetching again
    // For demo, we just trigger the server action
    const isBanned = confirm(`Are you sure you want to ${user.is_banned ? 'enable' : 'disable'} ${user.email}?`)
    if (!isBanned) return;
    
    setIsLoading(true)
    const res = await disableUser(user.id, !user.is_banned)
    if (res.success) {
      toast?.success(`User ${!user.is_banned ? 'disabled' : 'enabled'}`)
      window.location.reload()
    } else {
      alert(res.error)
    }
    setIsLoading(false)
  }

  const columns = [
    { 
      accessorKey: 'full_name', 
      header: 'Name',
      cell: info => <div className="font-medium text-gray-900">{info.getValue() || 'No Name'}</div>
    },
    { 
      accessorKey: 'email', 
      header: 'Email',
      cell: info => <div className="text-gray-500">{info.getValue()}</div>
    },
    { 
      accessorKey: 'role', 
      header: 'Role',
      cell: info => (
        <span className="badge badge-info uppercase">{info.getValue()}</span>
      )
    },
    { 
      accessorKey: 'created_at', 
      header: 'Joined',
      cell: info => new Date(info.getValue()).toLocaleDateString()
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleToggleDisable(row.original)} className={row.original.is_banned ? 'text-emerald-600' : 'text-amber-600'}>
            {row.original.is_banned ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
          </Button>
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500">Manage administrator accounts and roles.</p>
        </div>
        <Button onClick={() => setShowInviteModal(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Invite Admin
        </Button>
      </div>
      
      <DataTable 
        columns={columns} 
        data={users} 
        searchKey="email" 
        searchPlaceholder="Search users by email..." 
      />

      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold mb-4">Invite Administrator</h3>
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input name="full_name" required className="w-full border border-gray-300 rounded-lg p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email Address</label>
                <input name="email" type="email" required className="w-full border border-gray-300 rounded-lg p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select name="role" required className="w-full border border-gray-300 rounded-lg p-2">
                  <option value="admin">Administrator (Standard)</option>
                  <option value="super_admin">Super Administrator</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="ghost" onClick={() => setShowInviteModal(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>{isLoading ? 'Inviting...' : 'Send Invite'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
