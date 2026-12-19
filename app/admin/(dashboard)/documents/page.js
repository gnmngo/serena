'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Edit2, Loader2, CheckCircle2, X, Upload, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '../../components/DataTable';
import { getDocuments, createDocument, updateDocument } from '@/actions/documents';
import { bulkSoftDelete, bulkRestore } from '@/actions/crud';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

const EMPTY_FORM = {
  title: '',
  description: '',
  file_url: '',
  file_type: 'PDF',
  category: '',
  is_published: false,
};

function detectFileType(filename) {
  const ext = (filename.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') return 'PDF';
  if (['doc', 'docx'].includes(ext)) return 'DOCX';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'XLSX';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return 'Image';
  return 'Other';
}

export default function DocumentsAdminPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleted, setShowDeleted] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const supabase = createClient();

  const loadData = async () => {
    try {
      const result = await getDocuments(showDeleted);
      setData(result || []);
    } catch {
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function load() { await loadData(); }
    load();
  }, [showDeleted]);

  const handleBulkDelete = async (selectedRows) => {
    if (!confirm(`Are you sure you want to delete ${selectedRows.length} items?`)) return;
    const ids = selectedRows.map((r) => r.id);
    const res = await bulkSoftDelete('documents', ids, '/admin/documents');
    if (res?.error) toast.error(res.error);
    else {
      toast.success('Deleted successfully');
      loadData();
    }
  };

  const handleBulkRestore = async (selectedRows) => {
    if (!confirm(`Are you sure you want to restore ${selectedRows.length} items?`)) return;
    const ids = selectedRows.map((r) => r.id);
    const res = await bulkRestore('documents', ids, '/admin/documents');
    if (res?.error) toast.error(res.error);
    else {
      toast.success('Restored successfully');
      loadData();
    }
  };

  const openCreateModal = () => {
    setEditingRecord(null);
    setFormData(EMPTY_FORM);
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setFormData({
      title: record.title || '',
      description: record.description || '',
      file_url: record.file_url || '',
      file_type: record.file_type || 'PDF',
      category: record.category || '',
      is_published: !!record.is_published,
    });
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File must be under 50MB');
      return;
    }
    setSelectedFile(file);
    setFormData((prev) => ({
      ...prev,
      file_type: detectFileType(file.name),
      title: prev.title || file.name.replace(/\.[^.]+$/, ''),
    }));
  };

  const uploadFile = async () => {
    if (!selectedFile) return { url: formData.file_url };
    setUploading(true);
    try {
      const ext = selectedFile.name.split('.').pop() || 'bin';
      const path = `documents/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage
        .from('media')
        .upload(path, selectedFile, { upsert: true });
      if (error) return { error: error.message };
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);
      return { url: urlData.publicUrl };
    } catch (e) {
      return { error: e.message };
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedFile && !formData.file_url) {
      toast.error('Please upload a file first.');
      return;
    }

    setSaving(true);
    try {
      const uploaded = await uploadFile();
      if (uploaded.error) {
        toast.error('File upload failed: ' + uploaded.error);
        return;
      }

      const payload = { ...formData, file_url: uploaded.url };
      const res = editingRecord
        ? await updateDocument(editingRecord.id, payload)
        : await createDocument(payload);

      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(editingRecord ? 'Document updated!' : 'Document uploaded!');
        setIsModalOpen(false);
        loadData();
      }
    } catch {
      toast.error('An error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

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
        <div className="font-medium text-gray-900">{row.getValue('title')}</div>
      ),
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => <span className="text-gray-600 text-sm">{row.getValue('category') || '—'}</span>,
    },
    {
      accessorKey: 'file_type',
      header: 'Type',
      cell: ({ row }) => (
        <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full font-medium">
          {row.getValue('file_type') || 'File'}
        </span>
      ),
    },
    {
      accessorKey: 'is_published',
      header: 'Published',
      cell: ({ row }) =>
        row.getValue('is_published') ? (
          <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4" /> Yes
          </span>
        ) : (
          <span className="flex items-center gap-1 text-gray-400 text-xs font-medium">
            <X className="w-4 h-4" /> No
          </span>
        ),
    },
    {
      accessorKey: 'created_at',
      header: 'Date',
      cell: ({ row }) => {
        const date = row.getValue('created_at');
        return date ? new Date(date).toLocaleDateString() : 'N/A';
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 justify-end">
          <Button variant="ghost" size="sm" onClick={() => openEditModal(row.original)} className="h-8 px-2 text-gray-500 hover:text-primary">
            <Edit2 className="w-4 h-4 mr-1" /> Edit
          </Button>
        </div>
      ),
    },
  ], []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-sm text-gray-500">Manage resolutions, policies, and files.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showDeleted}
              onChange={(e) => setShowDeleted(e.target.checked)}
              className="rounded border-gray-300"
            />
            Show Deleted
          </label>
          <Button onClick={openCreateModal} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Upload Document
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin mb-4" />
          Loading data...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          searchKey="title"
          searchPlaceholder="Search documents..."
          bulkActions={
            showDeleted
              ? [{ label: 'Restore Selected', action: handleBulkRestore, variant: 'outline' }]
              : [{ label: 'Delete Selected', action: handleBulkDelete, variant: 'destructive' }]
          }
        />
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingRecord ? 'Edit Document' : 'Upload Document'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                  placeholder="e.g. SC Resolution No. 1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Document File {!editingRecord && <span className="text-red-500">*</span>}
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center gap-1 text-sm text-gray-600 hover:border-primary hover:bg-blue-50/40 transition"
                >
                  <Upload className="w-5 h-5 text-primary" />
                  <span className="font-medium">
                    {selectedFile
                      ? selectedFile.name
                      : formData.file_url
                      ? 'Replace uploaded file'
                      : 'Click to choose file (PDF, DOCX, XLSX, Image — max 50MB)'}
                  </span>
                </button>
                {!selectedFile && formData.file_url && (
                  <a
                    href={formData.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline mt-2"
                  >
                    <FileText className="w-3.5 h-3.5" /> View current file
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">File Type</label>
                  <select
                    value={formData.file_type}
                    onChange={(e) => setFormData({ ...formData, file_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm bg-white"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="XLSX">XLSX</option>
                    <option value="Image">Image</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                    placeholder="e.g. Resolution, Policy, Report"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary text-sm"
                  placeholder="Brief description of the document..."
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                />
                <label htmlFor="is_published" className="text-sm font-medium text-gray-700">
                  Published (Visible to public)
                </label>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} disabled={saving || uploading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving || uploading} className="flex items-center gap-2">
                  {(saving || uploading) && <Loader2 className="w-4 h-4 animate-spin" />}
                  {uploading ? 'Uploading...' : editingRecord ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
