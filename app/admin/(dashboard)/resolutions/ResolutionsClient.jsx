'use client'

import { toast } from 'sonner';
import { useState, useEffect, useMemo } from 'react'
import { Plus, Edit2, CheckCircle2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable } from '../../components/DataTable'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createResolution, updateResolution } from '../../../actions/resolutions'
import { bulkSoftDelete, bulkRestore, bulkPermanentDelete } from '../../../actions/crud'
import { useRouter } from 'next/navigation'

export function ResolutionsClient({ initialData }) {
  const router = useRouter()
  const [data, setData] = useState(initialData)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    is_published: 'false',
    version: '1.0'
  })

  // Synchronize data when initialData changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(initialData)
  }, [initialData])

  const handleBulkSoftDelete = async (selectedRows) => {
    if (!confirm(`Are you sure you want to soft delete ${selectedRows.length} resolutions?`)) return
    
    const ids = selectedRows.map(r => r.id)
    const res = await bulkSoftDelete('documents', ids, '/admin/resolutions')
    
    if (res.error) toast.error(res.error)
    else router.refresh()
  }

  const handleBulkRestore = async (selectedRows) => {
    if (!confirm(`Are you sure you want to restore ${selectedRows.length} resolutions?`)) return
    
    const ids = selectedRows.map(r => r.id)
    const res = await bulkRestore('documents', ids, '/admin/resolutions')
    
    if (res.error) toast.error(res.error)
    else router.refresh()
  }

  const handleBulkPermanentDelete = async (selectedRows) => {
    if (!confirm(`Are you sure you want to permanently delete ${selectedRows.length} resolutions? This cannot be undone.`)) return
    
    const ids = selectedRows.map(r => r.id)
    const res = await bulkPermanentDelete('documents', ids, '/admin/resolutions')
    
    if (res.error) toast.error(res.error)
    else router.refresh()
  }

  const openNewModal = () => {
    setEditingItem(null)
    setFormData({ title: '', description: '', is_published: 'false', version: '1.0' })
    setIsModalOpen(true)
  }

  const openEditModal = (item) => {
    setEditingItem(item)
    setFormData({
      title: item.title || '',
      description: item.description || '',
      is_published: item.is_published ? 'true' : 'false',
      version: item.version || '1.0'
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const formDataObj = new FormData()
    formDataObj.append('title', formData.title)
    formDataObj.append('description', formData.description)
    formDataObj.append('is_published', formData.is_published)
    formDataObj.append('version', formData.version)

    let res;
    if (editingItem) {
      res = await updateResolution(editingItem.id, formDataObj)
    } else {
      res = await createResolution(formDataObj)
    }

    if (res.error) {
      toast.error(res.error)
    } else {
      setIsModalOpen(false)
      router.refresh()
    }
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
    { accessorKey: 'title', header: 'Resolution Title' },
    { accessorKey: 'version', header: 'Version' },
    {
      accessorKey: 'is_published',
      header: 'Status',
      cell: ({ row }) => (
        row.getValue('is_published') ? (
          <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium"><CheckCircle2 className="w-3 h-3" /> Published</span>
        ) : (
          <span className="flex items-center gap-1 text-amber-600 text-xs font-medium"><Clock className="w-3 h-3" /> Draft</span>
        )
      )
    },
    {
      accessorKey: 'created_at',
      header: 'Created At',
      cell: ({ row }) => new Date(row.getValue('created_at')).toLocaleDateString()
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 justify-end">
          <Button variant="ghost" size="sm" className="h-8 px-2 text-gray-500 hover:text-primary" onClick={() => openEditModal(row.original)}>
            <Edit2 className="w-4 h-4 mr-1" /> Edit
          </Button>
        </div>
      )
    }
  ], [])

  const bulkActions = [
    { label: "Soft Delete", action: handleBulkSoftDelete, variant: "destructive" },
    { label: "Restore", action: handleBulkRestore, variant: "outline" },
    { label: "Permanent Delete", action: handleBulkPermanentDelete, variant: "destructive" }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 capitalize">Resolutions</h1>
          <p className="text-sm text-gray-500">Manage resolutions records.</p>
        </div>
        <Button className="flex items-center gap-2" onClick={openNewModal}>
          <Plus className="w-4 h-4" /> Add New
        </Button>
      </div>

      <DataTable 
        columns={columns} 
        data={data} 
        searchKey="title"
        searchPlaceholder="Search resolutions..."
        bulkActions={bulkActions}
      />

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Resolution' : 'Add New Resolution'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="version">Version</Label>
                <Input id="version" required value={formData.version} onChange={e => setFormData({...formData, version: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.is_published} onValueChange={v => setFormData({...formData, is_published: v})}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Published</SelectItem>
                    <SelectItem value="false">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
