'use client'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'

export default function downloadsAdminPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 capitalize">downloads</h1>
          <p className="text-sm text-gray-500">Manage downloads records.</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add New
        </Button>
      </div>
      <DataTable columns={[{ accessorKey: 'id', header: 'ID' }, { accessorKey: 'name', header: 'Name' }, { accessorKey: 'created_at', header: 'Created At' }]} data={[]} />
    </div>
  )
}
