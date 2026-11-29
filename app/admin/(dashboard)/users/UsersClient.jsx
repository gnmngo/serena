'use client'
import { useState } from 'react'
import { Plus, UserX, UserCheck, Trash2, Shield, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'
import { inviteUser, disableUser, assignRole, deleteUser } from '../../../actions/users'
import { toast } from 'sonner'

export function UsersClient({ initialUsers }) {
  const [users, setUsers] = useState(initialUsers || [])
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleInvite = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    const formData = new FormData(e.target)
    const email = formData.get('email')
    const role = formData.get('role')
    const fullName = formData.get('full_name')

    const res = await inviteUser(email, role, fullName)
    if (res?.success) {
      toast.success('User invited successfully!')
      setShowInviteModal(false)
      window.location.reload()
    } else {
      toast.error(res?.error || 'Failed to invite user')
    }
    setIsLoading(false)
  }

  const handleToggleDisable = async (user) => {
    const action = user.is_banned ? 'enable' : 'disable'
    if (!confirm(`Are you sure you want to ${action} ${user.email}?`)) return

    setIsLoading(true)
    const res = await disableUser(user.id, !user.is_banned)
    if (res?.success) {
      toast.success(`User ${user.is_banned ? 'enabled' : 'disabled'}`)
      setUsers(users.map(u => u.id === user.id ? { ...u, is_banned: !user.is_banned } : u))
    } else {
      toast.error(res?.error || `Failed to ${action} user`)
    }
    setIsLoading(false)
  }

  const handleRoleChange = async (user, newRole) => {
    if (user.role === newRole) return
    if (!confirm(`Change role of ${user.email} to ${newRole === 'super_admin' ? 'Super Administrator' : 'Administrator'}?`)) return

    setIsLoading(true)
    const res = await assignRole(user.id, newRole)
    if (res?.success) {
      toast.success(`Role updated to ${newRole}`)
      setUsers(users.map(u => u.id === user.id ? { ...u, role: newRole } : u))
    } else {
      toast.error(res?.error || 'Failed to update role')
    }
    setIsLoading(false)
  }

  const handleDeleteUser = async (user) => {
    if (!confirm(`Are you sure you want to permanently delete the account for ${user.email}? This action cannot be undone.`)) return

    setIsLoading(true)
    const res = await deleteUser(user.id)
    if (res?.success) {
      toast.success('User deleted successfully')
      setUsers(users.filter(u => u.id !== user.id))
    } else {
      toast.error(res?.error || 'Failed to delete user')
    }
    setIsLoading(false)
  }

  const columns = [
    { 
      accessorKey: 'full_name', 
      header: 'Name',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">{row.original.full_name || 'No Name'}</div>
          <div className="text-xs text-gray-400 sm:hidden">{row.original.email}</div>
        </div>
      )
    },
    { 
      accessorKey: 'email', 
      header: 'Email',
      cell: info => <div className="text-gray-600">{info.getValue()}</div>
    },
    { 
      accessorKey: 'role', 
      header: 'Role',
      cell: ({ row }) => (
        <select
          value={row.original.role || 'admin'}
          onChange={(e) => handleRoleChange(row.original, e.target.value)}
          disabled={isLoading}
          className="text-xs font-semibold uppercase px-2 py-1 rounded border border-gray-200 bg-white focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="admin">Admin</option>
          <option value="super_admin">Super Admin</option>
        </select>
      )
    },
    { 
      id: 'status',
      header: 'Status',
      cell: ({ row }) => (
        row.original.is_banned ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
            Disabled
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">
            Active
          </span>
        )
      )
    },
    { 
      accessorKey: 'created_at', 
      header: 'Joined',
      cell: info => info.getValue() ? new Date(info.getValue()).toLocaleDateString() : '—'
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex justify-end items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            title={row.original.is_banned ? 'Enable Account' : 'Disable Account'}
            onClick={() => handleToggleDisable(row.original)} 
            disabled={isLoading}
            className={row.original.is_banned ? 'text-emerald-600 hover:text-emerald-700' : 'text-amber-600 hover:text-amber-700'}
          >
            {row.original.is_banned ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            title="Delete Account"
            onClick={() => handleDeleteUser(row.original)} 
            disabled={isLoading}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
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
          <p className="text-sm text-gray-500">Manage administrator accounts, permissions, and roles.</p>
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
                <input name="full_name" required className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" placeholder="Juan dela Cruz" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email Address</label>
                <input name="email" type="email" required className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none" placeholder="admin@parsu.edu.ph" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Role</label>
                <select name="role" required className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none bg-white">
                  <option value="admin">Administrator (Standard)</option>
                  <option value="super_admin">Super Administrator</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <Button type="button" variant="ghost" onClick={() => setShowInviteModal(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Inviting...</> : 'Send Invite'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
