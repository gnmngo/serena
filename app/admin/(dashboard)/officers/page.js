'use client';

import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, RotateCcw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '../../components/DataTable';
import { getOfficers, createOfficer, updateOfficer } from '@/actions/officers';
import { getCommittees } from '@/actions/committees';
import { bulkSoftDelete, bulkRestore } from '@/actions/crud';
import { toast } from 'sonner';

export default function OfficersAdminPage() {
  const [data, setData] = useState([]);
  const [committees, setCommittees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleted, setShowDeleted] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    biography: '',
    committee_id: '',
    contact_email: '',
    photo_url: '',
    term_start: '',
    term_end: ''
  });

  const loadData = async () => {
    try {
      const [officerData, committeeData] = await Promise.all([
        getOfficers(showDeleted),
        getCommittees()
      ]);
      setData(officerData || []);
      setCommittees(committeeData || []);
    } catch (e) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [showDeleted]);

  const handleBulkDelete = async (selectedRows) => {
    if (!confirm(`Are you sure you want to delete ${selectedRows.length} items?`)) return;
    const ids = selectedRows.map((r) => r.id);
    const res = await bulkSoftDelete('officers', ids, '/admin/officers');
    if (res?.error) toast.error(res.error);
    else {
      toast.success('Deleted successfully');
      loadData();
    }
  };

  const handleBulkRestore = async (selectedRows) => {
    if (!confirm(`Are you sure you want to restore ${selectedRows.length} items?`)) return;
    const ids = selectedRows.map((r) => r.id);
    const res = await bulkRestore('officers', ids, '/admin/officers');
    if (res?.error) toast.error(res.error);
    else {
      toast.success('Restored successfully');
      loadData();
    }
  };

  const openCreateModal = () => {
    setEditingRecord(null);
    setFormData({
      name: '',
      position: '',
      biography: '',
      committee_id: '',
      contact_email: '',
      photo_url: '',
      term_start: '',
      term_end: ''
    });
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
      term_start: record.term_start ? record.term_start.split('T')[0] : '',
      term_end: record.term_end ? record.term_end.split('T')[0] : ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // Clean up empty strings for ids or dates if necessary
    const payload = { ...formData };
    if (!payload.committee_id) payload.committee_id = null;
    if (!payload.term_start) payload.term_start = null;
    if (!payload.term_end) payload.term_end = null;

    try {
      if (editingRecord) {
        const res = await updateOfficer(editingRecord.id, payload);
        if (res?.error) {
          toast.error(res.error);
        } else {
          toast.success('Updated successfully');
          setIsModalOpen(false);
          loadData();
        }
      } else {
        const res = await createOfficer(payload);
        if (res?.error) {
          toast.error(res.error);
        } else {
          toast.success('Created successfully');
          setIsModalOpen(false);
          loadData();
        }
      }
    } catch (error) {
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
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div className="font-medium text-gray-900">
          {row.getValue('name')}
        </div>
      ),
    },
    {
      accessorKey: 'position',
      header: 'Position',
    },
    {
      id: 'committee_name',
      accessorFn: (row) => row.committees?.name || 'None',
      header: 'Committee',
    },
    {
      accessorKey: 'contact_email',
      header: 'Email',
    },
    {
      accessorKey: 'created_at',
      header: 'Date Created',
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
    }
  ], []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Officers</h1>
          <p className="text-sm text-gray-500">Manage student council officers and roles.</p>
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
            <Plus className="w-4 h-4" /> Add New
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
          searchKey="name"
          searchPlaceholder="Search officers..."
          bulkActions={
            showDeleted 
            ? [{ label: 'Restore Selected', action: handleBulkRestore, variant: 'outline' }] 
            : [{ label: 'Delete Selected', action: handleBulkDelete, variant: 'destructive' }]
          }
        />
      )}

      {/* Modal for Create/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {editingRecord ? 'Edit Officer' : 'Create Officer'}
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                    placeholder="e.g. John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({...formData, position: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                    placeholder="e.g. President"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Biography</label>
                <textarea
                  rows={3}
                  value={formData.biography}
                  onChange={(e) => setFormData({...formData, biography: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                  placeholder="Short bio..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Committee</label>
                  <select
                    value={formData.committee_id}
                    onChange={(e) => setFormData({...formData, committee_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                  >
                    <option value="">None</option>
                    {committees.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({...formData, contact_email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Photo URL</label>
                <input
                  type="text"
                  value={formData.photo_url}
                  onChange={(e) => setFormData({...formData, photo_url: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                  placeholder="https://..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Term Start</label>
                  <input
                    type="date"
                    value={formData.term_start}
                    onChange={(e) => setFormData({...formData, term_start: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Term End</label>
                  <input
                    type="date"
                    value={formData.term_end}
                    onChange={(e) => setFormData({...formData, term_end: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className="flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingRecord ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
