'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Edit2, Trash2, Loader2, Upload, X, FileText, Download as DownloadIcon, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { createDownload, renameDownload, deleteDownload } from '@/actions/downloads'

const MAX_FILE_SIZE = 50 * 1024 * 1024

function formatSize(bytes) {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function DownloadsAdminPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const fileInputRef = useRef(null)

  const loadData = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('downloads')
        .select('id, title, file_id, download_count, file:media(file_name, file_url)')
        .order('title', { ascending: true })
      if (error) {
        toast.error(error.message)
        return
      }
      setRows(data || [])
    } catch (e) {
      toast.error(e?.message || 'Failed to load downloads')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function load() { await loadData() }
    load()
  }, [])

  const openCreateModal = () => {
    setEditingRecord(null)
    setTitle('')
    setFile(null)
    setIsModalOpen(true)
  }

  const openEditModal = (record) => {
    setEditingRecord(record)
    setTitle(record.title || '')
    setFile(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return
    setIsModalOpen(false)
  }

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0]
    if (!picked) return
    if (picked.size > MAX_FILE_SIZE) {
      toast.error('File must be under 50MB')
      e.target.value = ''
      return
    }
    setFile(picked)
    if (!title.trim()) setTitle(picked.name.replace(/\.[^.]+$/, ''))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      toast.error('Title is required')
      return
    }

    setSaving(true)
    try {
      if (editingRecord) {
        const res = await renameDownload(editingRecord.id, trimmed)
        if (res?.error) {
          toast.error(res.error)
          return
        }
        toast.success('Download renamed')
      } else {
        if (!file) {
          toast.error('Please choose a file to upload')
          return
        }
        const supabase = createClient()
        const ext = file.name.includes('.') ? file.name.split('.').pop() : 'bin'
        const path = `downloads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

        const { error: uploadError } = await supabase.storage
          .from('media')
          .upload(path, file, { upsert: false, contentType: file.type || undefined })
        if (uploadError) {
          toast.error('Upload failed: ' + uploadError.message)
          return
        }

        const { data: urlData } = supabase.storage.from('media').getPublicUrl(path)
        const res = await createDownload({
          title: trimmed,
          file_name: file.name,
          file_url: urlData.publicUrl,
          file_type: ext,
          file_size: file.size,
          storage_path: path,
        })
        if (res?.error) {
          // don't leave an orphaned file in storage
          await supabase.storage.from('media').remove([path])
          toast.error(res.error)
          return
        }
        toast.success('Download added')
      }
      setIsModalOpen(false)
      await loadData()
    } catch (err) {
      toast.error(err?.message || 'An error occurred while saving.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (record) => {
    if (!confirm(`Delete "${record.title}"? This cannot be undone.`)) return
    setDeletingId(record.id)
    try {
      const res = await deleteDownload(record.id)
      if (res?.error) {
        toast.error(res.error)
        return
      }
      toast.success('Download deleted')
      await loadData()
    } catch (err) {
      toast.error(err?.message || 'Failed to delete download')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Downloads</h1>
          <p className="text-sm text-gray-500">Manage downloadable files and track how often they are downloaded.</p>
        </div>
        <Button onClick={openCreateModal} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Download
        </Button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 flex flex-col items-center">
          <Loader2 className="w-8 h-8 animate-spin mb-4" />Loading data...
        </div>
      ) : rows.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <FileText className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="font-medium text-gray-900">No downloads yet</p>
          <p className="text-sm text-gray-500 mb-4">Upload a file to make it available for download.</p>
          <Button onClick={openCreateModal} className="inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Download
          </Button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">File</th>
                  <th className="px-4 py-3 font-medium text-right">Downloads</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{row.title}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {row.file?.file_url ? (
                        <a href={row.file.file_url} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline">
                          {row.file.file_name || 'Open file'} <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-gray-400">No file attached</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
                        <DownloadIcon className="w-3 h-3" /> {row.download_count ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <Button variant="ghost" size="sm" onClick={() => openEditModal(row)}
                          className="h-8 px-2 text-gray-500 hover:text-primary">
                          <Edit2 className="w-4 h-4 mr-1" /> Rename
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(row)}
                          disabled={deletingId === row.id}
                          className="h-8 px-2 text-gray-500 hover:text-red-600">
                          {deletingId === row.id
                            ? <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            : <Trash2 className="w-4 h-4 mr-1" />} Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingRecord ? 'Rename Download' : 'Add Download'}
              </h2>
              <button type="button" onClick={closeModal}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                  placeholder="e.g. Student Handbook 2026" />
              </div>

              {!editingRecord && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    File <span className="text-red-500">*</span>
                  </label>
                  <input ref={fileInputRef} type="file" onChange={handleFileChange} className="hidden" />
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary hover:bg-primary/5 transition-colors">
                    <Upload className="w-6 h-6 mx-auto mb-2 text-gray-400" />
                    {file ? (
                      <span className="text-sm text-gray-900 font-medium">
                        {file.name} <span className="text-gray-500">({formatSize(file.size)})</span>
                      </span>
                    ) : (
                      <span className="text-sm text-gray-500">Click to choose a file (max 50MB)</span>
                    )}
                  </button>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={closeModal} disabled={saving}>Cancel</Button>
                <Button type="submit" disabled={saving} className="flex items-center gap-2 min-w-[110px]">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? 'Saving...' : editingRecord ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
