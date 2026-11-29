'use client';

import { toast } from 'sonner';
import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, RotateCcw, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '../../components/DataTable';
import { getMinutes, createMinute, updateMinute } from '@/actions/minutes';
import { bulkSoftDelete, bulkRestore } from '@/actions/crud';

export default function MinutesAdminPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleted, setShowDeleted] = useState(false);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    meeting_date: '',
    location: '',
    agenda: '',
    minutes_content: '',
    is_published: false
  });

  const loadData = async () => {
    try {
      const result = await getMinutes(showDeleted);
      setData(result || []);
    } catch (e) {
      console.error(e);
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
    const res = await bulkSoftDelete('meeting_minutes', ids, '/admin/minutes');
    if (res.error) toast.error(res.error);
    else loadData();
  };

  const handleBulkRestore = async (selectedRows) => {
    if (!confirm(`Are you sure you want to restore ${selectedRows.length} items?`)) return;
    const ids = selectedRows.map((r) => r.id);
    const res = await bulkRestore('meeting_minutes', ids, '/admin/minutes');
    if (res.error) toast.error(res.error);
    else loadData();
  };

  const openCreateModal = () => {
    setEditingRecord(null);
    setFormData({
      title: '',
      meeting_date: '',
      location: '',
      agenda: '',
      minutes_content: '',
      is_published: false
    });
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setFormData({
      title: record.title || '',
      meeting_date: record.meeting_date ? new Date(record.meeting_date).toISOString().slice(0, 16) : '',
      location: record.location || '',
      agenda: record.agenda || '',
      minutes_content: record.minutes_content || '',
      is_published: !!record.is_published
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      meeting_date: new Date(formData.meeting_date).toISOString()
    };
    
    if (editingRecord) {
      const res = await updateMinute(editingRecord.id, payload);
      if (res.error) toast.error(res.error);
      else {
        setIsModalOpen(false);
        loadData();
      }
    } else {
      const res = await createMinute(payload);
      if (res.error) toast.error(res.error);
      else {
        setIsModalOpen(false);
        loadData();
      }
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
        <div className="font-medium text-gray-900">
          {row.getValue('title')}
        </div>
      ),
    },
    {
      accessorKey: 'meeting_date',
      header: 'Meeting Date',
      cell: ({ row }) => {
        const date = row.getValue('meeting_date');
        return date ? new Date(date).toLocaleString() : 'N/A';
      },
    },
    {
      accessorKey: 'location',
      header: 'Location',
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
          <h1 className="text-2xl font-bold text-gray-900">Minutes</h1>
          <p className="text-sm text-gray-500">Manage meeting minutes and agendas.</p>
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
        <div className="p-12 text-center text-gray-500">Loading data...</div>
      ) : (
        <DataTable 
          columns={columns} 
          data={data} 
          searchKey="title"
          searchPlaceholder="Search minutes..."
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
                {editingRecord ? 'Edit Meeting Minute' : 'Create Meeting Minute'}
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                    placeholder="e.g. Q1 General Assembly"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Date</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.meeting_date}
                      onChange={(e) => setFormData({...formData, meeting_date: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                      placeholder="e.g. CEC Conference Room"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Agenda</label>
                  <textarea
                    rows={3}
                    value={formData.agenda}
                    onChange={(e) => setFormData({...formData, agenda: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                    placeholder="Meeting agenda items..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Minutes Content</label>
                  <textarea
                    rows={6}
                    value={formData.minutes_content}
                    onChange={(e) => setFormData({...formData, minutes_content: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
                    placeholder="Detailed minutes of the meeting..."
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_published"
                    checked={formData.is_published}
                    onChange={(e) => setFormData({...formData, is_published: e.target.checked})}
                    className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                  />
                  <label htmlFor="is_published" className="text-sm font-medium text-gray-700">
                    Published (Visible to public)
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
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
