'use client'

import { toast } from 'sonner';
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Plus, Edit2, CheckCircle2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'
import { getProjects, softDeleteProjects } from '../../../actions/projects'

export default function ProjectsAdminPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const result = await getProjects()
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
    if (!confirm(`Are you sure you want to delete ${selectedRows.length} projects?`)) return
    
    const ids = selectedRows.map(r => r.id)
    const res = await softDeleteProjects(ids)
    
    if (res.error) toast.error(res.error)
    else setData(data.filter(d => !ids.includes(d.id)))
  }

  const columns = useMemo(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <input type="checkbox" className="rounded border-gray-300 text-primary" checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} />
      ),
      cell: ({ row }) => (
        <input type="checkbox" className="rounded border-gray-300 text-primary" checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />
      ),
      enableSorting: false,
    },
    { accessorKey: 'title', header: 'Project Title' },
    { accessorKey: 'status', header: 'Status', cell: ({ row }) => <span className="capitalize">{row.getValue('status')}</span> },
    { accessorKey: 'budget', header: 'Budget', cell: ({ row }) => `₱${row.getValue('budget')}` },
    { 
      accessorKey: 'completion_percentage', 
      header: 'Progress', 
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-full bg-gray-200 rounded-full h-2 max-w-[100px]">
            <div className="bg-primary h-2 rounded-full" style={{ width: `${row.getValue('completion_percentage')}%` }}></div>
          </div>
          <span className="text-xs text-gray-500">{row.getValue('completion_percentage')}%</span>
        </div>
      )
    },
    {
      accessorKey: 'is_published',
      header: 'Visibility',
      cell: ({ row }) => (
        row.getValue('is_published') ? (
          <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium"><CheckCircle2 className="w-3 h-3" /> Published</span>
        ) : (
          <span className="flex items-center gap-1 text-amber-600 text-xs font-medium"><Clock className="w-3 h-3" /> Draft</span>
        )
      )
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 justify-end">
          <Link href={`/admin/projects/${row.original.id}`}>
            <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-primary">
              <Edit2 className="w-4 h-4 mr-1" /> Edit
            </Button>
          </Link>
        </div>
      )
    }
  ], [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500">Manage ongoing, completed, and proposed projects.</p>
        </div>
        <Link href="/admin/projects/new">
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Project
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
          searchPlaceholder="Search projects..."
          onBulkAction={handleBulkDelete}
        />
      )}
    </div>
  )
}
