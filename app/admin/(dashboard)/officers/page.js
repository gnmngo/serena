'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Edit2, Loader2, Upload, X, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '../../components/DataTable';
import { getOfficers, createOfficer, updateOfficer } from '@/actions/officers';
import { getCommittees } from '@/actions/committees';
import { bulkSoftDelete, bulkRestore } from '@/actions/crud';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';

const EMPTY_FORM = {
  name: '',
  position: '',
  biography: '',
  committee_id: '',
  contact_email: '',
  photo_url: '',
};

export default function OfficersAdminPage() {
  const [data, setData] = useState([]);
  const [committees, setCommittees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleted, setShowDeleted] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Photo upload state
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const supabase = createClient();

  const loadData = async () => {
    try {
      const [officerData, committeeData] = await Promise.all([
        getOfficers(showDeleted),
        getCommittees(),
      ]);
      setData(officerData || []);
      setCommittees(committeeData || []);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function load() { await loadData(); }
    load();
  }, [showDeleted]);

  const handleBulkDelete = async (selectedRows) => {
    if (!confirm(`Delete ${selectedRows.length} officers?`)) return;
    const ids = selectedRows.map((r) => r.id);
    const res = await bulkSoftDelete('officers', ids, '/admin/officers');
    if (res?.error) toast.error(res.error);
    else { toast.success('Deleted'); loadData(); }
  };

  const handleBulkRestore = async (selectedRows) => {
    if (!confirm(`Restore ${selectedRows.length} officers?`)) return;
    const ids = selectedRows.map((r) => r.id);
    const res = await bulkRestore('officers', ids, '/admin/officers');
    if (res?.error) toast.error(res.error);
    else { toast.success('Restored'); loadData(); }
  };

  const openCreateModal = () => {
    setEditingRecord(null);
    setFormData(EMPTY_FORM);
    setPhotoFile(null);
    setPhotoPreview('');
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setFormData({
      name: record.name || '',
      position: record.position || '',
      biography: record.biography || '',
      committee_id: record.committee_id || '',
      contact_email: record.contact_email || '',
      photo_url: record.photo_url || '',
    });
    setPhotoFile(null);
    setPhotoPreview(record.photo_url || '');
    setIsModalOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo must be under 5MB');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const uploadPhoto = async () => {
    if (!photoFile) return formData.photo_url;
    setUploading(true);
    try {
      const ext = photoFile.name.split('.').pop();
      const filename = `officers/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage
        .from('media')
        .upload(filename, photoFile, { upsert: true });
      if (error) throw error;
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(filename);
      return urlData.publicUrl;
    } catch (e) {
      toast.error('Photo upload failed: ' + e.message);
      return formData.photo_url;
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const photo_url = await uploadPhoto();
      const payload = {
        ...formData,
        photo_url,
        committee_id: formData.committee_id || null,
      };

      const res = editingRecord
        ? await updateOfficer(editingRecord.id, payload)
        : await createOfficer(payload);

      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(editingRecord ? 'Officer updated!' : 'Officer created!');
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
        <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary"
          checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} />
      ),
      cell: ({ row }) => (
        <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-primary"
          checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.photo_url ? (
            <img src={row.original.photo_url} alt={row.getValue('name')}
              className="w-8 h-8 rounded-full object-cover border border-gray-200" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
              {row.getValue('name')?.charAt(0)}
            </div>
          )}
          <span className="font-medium text-gray-900">{row.getValue('name')}</span>
        </div>
      ),
    },
    {
      accessorKey: 'position',
      header: 'Position',
      cell: ({ row }) => <span className="text-gray-700 text-sm">{row.getValue('position')}</span>,
    },
    {
      id: 'committee_name',
      accessorFn: (row) => row.committees?.name || '—',
      header: 'Committee',
      cell: ({ getValue }) => (
        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
          {getValue()}
        </span>
      ),
    },
    {
      accessorKey: 'contact_email',
      header: 'Email',
      cell: ({ row }) => <span className="text-gray-500 text-sm">{row.getValue('contact_email') || '—'}</span>,
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 justify-end">
          <Button variant="ghost" size="sm" onClick={() => openEditModal(row.original)}
            className="h-8 px-2 text-gray-500 hover:text-primary">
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
          <h1 className="text-2xl font-bold text-gray-900">Officers</h1>
          <p className="text-sm text-gray-500">Manage student council officers — AY 2026-2027.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)}
              className="rounded border-gray-300" />
            Show Deleted
          </label>
          <Button onClick={openCreateModal} className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Officer
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 flex flex-col items-center">
          <Loader2 className="w-8 h-8 animate-spin mb-4" />Loading data...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
          searchKey="name"
          searchPlaceholder="Search officers..."
          bulkActions={
            showDeleted
              ? [{ label: 'Restore Selected', action: handleBulkRestore, variant: 'outline' }]
              : [{ label: 'Delete Selected', action: handleBulkDelete, variant: 'destructive' }]
          }
        />
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingRecord ? 'Edit Officer' : 'Add Officer'}
              </h2>
              <button onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* Photo Upload */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview"
                      className="w-24 h-24 rounded-full object-cover border-4 border-primary/20 shadow" />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gray-100 border-4 border-dashed border-gray-300 flex items-center justify-center">
                      <User className="w-10 h-10 text-gray-400" />
                    </div>
                  )}
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center shadow hover:bg-primary-dark transition">
                    <Upload className="w-4 h-4" />
                  </button>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*"
                  className="hidden" onChange={handlePhotoChange} />
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="text-sm text-primary hover:underline font-medium">
                  {photoPreview ? 'Change Photo' : 'Upload Photo'}
                </button>
                {photoPreview && (
                  <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(''); setFormData({...formData, photo_url: ''}); }}
                    className="text-xs text-red-500 hover:underline">
                    Remove Photo
                  </button>
                )}
              </div>

              {/* Name & Position */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                  <input type="text" required value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                    placeholder="e.g. Juan dela Cruz" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Position <span className="text-red-500">*</span></label>
                  <input type="text" required value={formData.position}
                    onChange={(e) => setFormData({...formData, position: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                    placeholder="e.g. President" />
                </div>
              </div>

              {/* Committee & Email */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Committee</label>
                  <select value={formData.committee_id}
                    onChange={(e) => setFormData({...formData, committee_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm bg-white">
                    <option value="">— None —</option>
                    {committees.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                  <input type="email" value={formData.contact_email}
                    onChange={(e) => setFormData({...formData, contact_email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                    placeholder="email@parsu.edu.ph" />
                </div>
              </div>

              {/* Biography */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Biography / Description</label>
                <textarea rows={4} value={formData.biography}
                  onChange={(e) => setFormData({...formData, biography: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm resize-none"
                  placeholder="Short bio, program, achievements..." />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} disabled={saving || uploading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving || uploading} className="flex items-center gap-2 min-w-[110px]">
                  {(saving || uploading) && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving || uploading ? 'Saving...' : editingRecord ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
