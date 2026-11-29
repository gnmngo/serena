'use client'
import { useState, useEffect, useMemo } from 'react'
import { Eye, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'
import { getFeedback, softDeleteFeedback, updateFeedback } from '../../../actions/feedback'

const STATUSES = [
  { value: 'received', label: 'Received' },
  { value: 'under_review', label: 'Under review' },
  { value: 'approved', label: 'Approved' },
  { value: 'implemented', label: 'Implemented' },
  { value: 'declined', label: 'Declined' },
]

const STATUS_STYLE = {
  received: 'bg-amber-100 text-amber-700',
  under_review: 'bg-blue-100 text-blue-700',
  approved: 'bg-emerald-100 text-emerald-700',
  implemented: 'bg-purple-100 text-purple-700',
  declined: 'bg-red-100 text-red-700',
}

export default function FeedbackAdminPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('received')
  const [isPublic, setIsPublic] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadData = async () => {
    try {
      setData((await getFeedback()) || [])
    } catch (e) {
      toast.error('Failed to load feedback: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function load() { await loadData() }
    load()
  }, [])

  const openItem = (item) => {
    setSelected(item)
    setStatus(item.status || 'received')
    setIsPublic(!!item.is_public)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await updateFeedback(selected.id, { status, is_public: isPublic })
      if (res?.error) toast.error(res.error)
      else {
        toast.success('Feedback updated')
        setSelected(null)
        loadData()
      }
    } finally {
      setSaving(false)
    }
  }

  const handleBulkDelete = async (rows) => {
    if (!confirm(`Delete ${rows.length} feedback item(s)?`)) return
    const res = await softDeleteFeedback(rows.map((r) => r.id))
    if (res?.error) toast.error(res.error)
    else { toast.success('Deleted'); loadData() }
  }

  const columns = useMemo(() => [
    {
      id: 'select',
      header: ({ table }) => <input type="checkbox" checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} />,
      cell: ({ row }) => <input type="checkbox" checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />,
      enableSorting: false,
      enableHiding: false,
    },
    { accessorKey: 'created_at', header: 'Date', cell: ({ row }) => row.original.created_at ? new Date(row.original.created_at).toLocaleDateString() : '—' },
    { accessorKey: 'subject', header: 'Subject', cell: ({ row }) => <span className="font-medium text-gray-900 line-clamp-1">{row.original.subject || '(no subject)'}</span> },
    { accessorKey: 'category', header: 'Category' },
    { accessorKey: 'submitter_name', header: 'From' },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const s = row.original.status
        return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLE[s] || 'bg-gray-100 text-gray-700'}`}>{STATUSES.find((x) => x.value === s)?.label || s}</span>
      },
    },
    { id: 'public', accessorFn: (r) => (r.is_public ? 'Public' : 'Private'), header: 'Visibility' },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => openItem(row.original)} className="h-8 px-2 text-gray-500 hover:text-primary">
            <Eye className="w-4 h-4 mr-1" /> Review
          </Button>
        </div>
      ),
    },
  ], [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Feedback Tracker</h1>
        <p className="text-sm text-gray-500">Review student feedback, update its status, and choose what is shown publicly.</p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 flex flex-col items-center"><Loader2 className="w-8 h-8 animate-spin mb-4" />Loading feedback...</div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          searchKey="subject"
          searchPlaceholder="Search feedback..."
          bulkActions={[{ label: 'Delete Selected', action: handleBulkDelete, variant: 'destructive' }]}
        />
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Review feedback</h2>
              <button onClick={() => setSelected(null)} aria-label="Close" className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <div className="text-xs text-gray-500">{selected.category} · {selected.submitter_name || 'Anonymous'}{selected.student_number ? ` (${selected.student_number})` : ''} · {selected.created_at ? new Date(selected.created_at).toLocaleString() : ''}</div>
                <h3 className="font-bold text-lg text-gray-900 mt-1">{selected.subject}</h3>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-lg p-4 border border-gray-100">{selected.message}</p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
                  {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="rounded border-gray-300" />
                Show on the public Feedback Portal
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button variant="outline" onClick={() => setSelected(null)} disabled={saving}>Cancel</Button>
                <Button onClick={handleSave} disabled={saving} className="min-w-[100px]">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
