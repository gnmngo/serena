'use client'
import { useState, useEffect, useMemo } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'
import { getFeedback, softDeleteFeedback } from '../../../actions/feedback'
import Link from 'next/link'

export default function FeedbackAdminPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getFeedback().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  const handleBulkDelete = async (selectedRows) => {
    if (!confirm('Delete selected?')) return
    const ids = selectedRows.map(r => r.id)
    await softDeleteFeedback(ids)
    setData(data.filter(d => !ids.includes(d.id)))
  }

  const columns = useMemo(() => [
    {
      id: 'select',
      header: ({ table }) => <input type="checkbox" checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} />,
      cell: ({ row }) => <input type="checkbox" checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />
    },
    { accessorKey: 'submitter_name', header: 'Main Descriptor' },
    { accessorKey: 'created_at', header: 'Date', cell: ({ row }) => new Date(row.getValue('created_at')).toLocaleDateString() }
  ], [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Feedback</h1>
        <Button className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add</Button>
      </div>
      {loading ? <div>Loading...</div> : <DataTable columns={columns} data={data} searchKey="submitter_name" onBulkAction={handleBulkDelete} />}
    </div>
  )
}
