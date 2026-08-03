'use client'

import { useState, useRef } from 'react'
import { UploadCloud, Folder, File, Image as ImageIcon, Search, Plus, Trash2, Filter, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { uploadMedia } from '../../../actions/media'

// Dummy data for initial UI render
const dummyMedia = [
  { id: 1, name: 'logo-transparent.png', type: 'image/png', size: '240 KB', url: '/placeholder.svg', folder: 'homepage', date: '2026-08-01' },
  { id: 2, name: 'resolution_012.pdf', type: 'application/pdf', size: '1.2 MB', url: '#', folder: 'documents', date: '2026-08-02' },
  { id: 3, name: 'president-profile.jpg', type: 'image/jpeg', size: '850 KB', url: '/placeholder.svg', folder: 'officers', date: '2026-08-03' },
]

export default function MediaLibraryPage() {
  const [media, setMedia] = useState(dummyMedia)
  const [isUploading, setIsUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleUpload(e.dataTransfer.files[0])
    }
  }

  const handleUpload = async (file) => {
    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', 'general')

    const result = await uploadMedia(formData)
    if (result.success) {
      // Normally we would refetch from server, but for UI optimism:
      setMedia([{ 
        id: result.data.id, 
        name: result.data.file_name, 
        type: result.data.mime_type, 
        size: (result.data.file_size / 1024).toFixed(2) + ' KB', 
        url: result.data.file_url,
        folder: result.data.folder_path,
        date: new Date().toISOString().split('T')[0]
      }, ...media])
      setShowUploadModal(false)
    } else {
      alert(result.error) // Simple error handling for now
    }
    setIsUploading(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
          <p className="text-sm text-gray-500">Manage all assets, documents, and images uploaded to the portal.</p>
        </div>
        <Button onClick={() => setShowUploadModal(true)} className="flex items-center gap-2">
          <UploadCloud className="w-4 h-4" /> Upload Files
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="bg-gray-100 border-none text-gray-700">All Files</Button>
          <Button variant="outline" size="sm" className="border-none text-gray-500 hover:text-gray-700">Images</Button>
          <Button variant="outline" size="sm" className="border-none text-gray-500 hover:text-gray-700">Documents</Button>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search files..." 
            className="w-full pl-9 pr-4 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {/* Folders */}
        <div className="border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 transition">
          <Folder className="w-10 h-10 text-blue-400 fill-blue-100" />
          <span className="text-sm font-medium text-gray-700">homepage/</span>
        </div>
        <div className="border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 transition">
          <Folder className="w-10 h-10 text-blue-400 fill-blue-100" />
          <span className="text-sm font-medium text-gray-700">documents/</span>
        </div>
        <div className="border border-gray-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-50 transition">
          <Folder className="w-10 h-10 text-blue-400 fill-blue-100" />
          <span className="text-sm font-medium text-gray-700">officers/</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-6">
        {media.map((file) => (
          <div key={file.id} className="group border border-gray-200 rounded-xl overflow-hidden bg-white hover:border-primary hover:shadow-md transition cursor-pointer relative">
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition z-10 flex gap-1">
               <button className="p-1.5 bg-white/90 text-red-500 rounded-md hover:bg-red-50 backdrop-blur-sm shadow-sm border border-gray-100">
                 <Trash2 className="w-3.5 h-3.5" />
               </button>
            </div>
            <div className="h-32 bg-gray-50 flex items-center justify-center border-b border-gray-100 relative">
              {file.type.startsWith('image/') ? (
                <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
              ) : (
                <File className="w-12 h-12 text-gray-300" />
              )}
            </div>
            <div className="p-3">
              <p className="text-sm font-semibold text-gray-900 truncate" title={file.name}>{file.name}</p>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-gray-500 uppercase">{file.type.split('/')[1] || 'file'}</span>
                <span className="text-xs text-gray-400">{file.size}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Upload to Media Library</h3>
              <button onClick={() => !isUploading && setShowUploadModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div 
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragActive ? 'border-primary bg-blue-50' : 'border-gray-300 hover:bg-gray-50'}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <UploadCloud className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-primary' : 'text-gray-400'}`} />
              <p className="text-gray-700 font-medium mb-1">Drag and drop files here</p>
              <p className="text-sm text-gray-500 mb-4">or</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
              />
              <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                {isUploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</> : 'Browse Files'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
