'use client'

import { toast } from 'sonner';
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Plus, Edit2, Pin, CheckCircle2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'
import { getAnnouncements, softDeleteAnnouncements } from '../../../actions/announcements'

export default function AnnouncementsAdminPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const result = await getAnnouncements()
        setData(result)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleBulkDelete = async (selectedRows) => {
    if (!confirm(`Are you sure you want to delete ${selectedRows.length} announcements?`)) return
    
    const ids = selectedRows.map(r => r.id)
    const res = await softDeleteAnnouncements(ids)
    
    if (res.error) toast.error(res.error)
    else setData(data.filter(d => !ids.includes(d.id)))
  }

  const columns = useMemo(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <input
          type="checkbox"
          className="rounded border-gray-300 text-primary focus:ring-primary"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          className="rounded border-gray-300 text-primary focus:ring-primary"
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => (
        <div className="font-medium text-gray-900 flex items-center gap-2">
          {row.original.is_pinned && <Pin className="w-3.5 h-3.5 text-primary" />}
          {row.getValue('title')}
        </div>
      ),
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => (
        <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
          {row.getValue('category') || 'Uncategorized'}
        </span>
      ),
    },
    {
      accessorKey: 'is_published',
      header: 'Status',
      cell: ({ row }) => (
        row.getValue('is_published') ? (
          <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium bg-emerald-50 px-2 py-1 rounded-full w-fit">
            <CheckCircle2 className="w-3 h-3" /> Published
          </span>
        ) : (
          <span className="flex items-center gap-1 text-amber-600 text-xs font-medium bg-amber-50 px-2 py-1 rounded-full w-fit">
            <Clock className="w-3 h-3" /> Draft
          </span>
        )
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'Date Created',
      cell: ({ row }) => (
        <span className="text-gray-500 text-sm">
          {new Date(row.getValue('created_at')).toLocaleDateString()}
        </span>
      ),
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 justify-end">
          <Link href={`/admin/announcements/${row.original.id}`}>
            <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-primary">
              <Edit2 className="w-4 h-4 mr-1" /> Edit
            </Button>
          </Link>
        </div>
      ),
    }
  ], [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          <p className="text-sm text-gray-500">Manage the official news and updates feed.</p>
        </div>
        <Link href="/admin/announcements/new">
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Announcement
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Loading data...</div>
      ) : (
        <DataTable 
          columns={columns} 
          data={data} 
          searchKey="title"
          searchPlaceholder="Search announcements..."
          onBulkAction={handleBulkDelete}
        />
      )}
    </div>
  )
}
