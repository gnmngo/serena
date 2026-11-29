'use client'

import { useState, useRef } from 'react'
import { UploadCloud, Folder, File, Search, Trash2, X, Link as LinkIcon, RefreshCw, Info, AlertCircle, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { uploadMedia, deleteMedia, replaceMedia } from '../../../actions/media'
import { toast } from 'sonner'

export function MediaLibraryClient({ initialMedia, folders }) {
  const [media, setMedia] = useState(initialMedia)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  
  const fileInputRef = useRef(null)
  const replaceInputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true)
    else if (e.type === "dragleave") setDragActive(false)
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
      setMedia([result.data, ...media])
      setShowUploadModal(false)
      toast.success('File uploaded successfully')
    } else {
      toast.error(result.error)
    }
    setIsUploading(false)
  }

  const handleDelete = async (file) => {
    if (!confirm(`Are you sure you want to delete ${file.file_name}?`)) return;
    const res = await deleteMedia(file.id);
    if (res.success) {
      setMedia(media.filter(m => m.id !== file.id))
      setSelectedFile(null)
    } else {
      toast.error(res.error || 'Cannot delete file. It might be in use.');
    }
  }

  const handleReplace = async (newFile) => {
    if (!selectedFile) return;
    setIsUploading(true)
    const formData = new FormData()
    formData.append('file', newFile)
    
    const res = await replaceMedia(selectedFile.id, formData)
    if (res.success) {
      setMedia(media.map(m => m.id === selectedFile.id ? res.data : m))
      setSelectedFile(res.data)
      toast.success('File replaced successfully')
    } else {
      toast.error(res.error)
    }
    setIsUploading(false)
  }

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url)
    toast.success('URL copied to clipboard')
  }

  const filteredMedia = media.filter(m => {
    if (filter === 'images' && !m.mime_type.startsWith('image/')) return false
    if (filter === 'documents' && m.mime_type.startsWith('image/')) return false
    if (search && !m.file_name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      <div className="flex-1 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
            <p className="text-sm text-gray-500">Manage all assets and documents.</p>
          </div>
          <Button onClick={() => setShowUploadModal(true)} className="flex items-center gap-2">
            <UploadCloud className="w-4 h-4" /> Upload Files
          </Button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex gap-2">
            <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('all')}>All Files</Button>
            <Button variant={filter === 'images' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('images')}>Images</Button>
            <Button variant={filter === 'documents' ? 'default' : 'outline'} size="sm" onClick={() => setFilter('documents')}>Documents</Button>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search files..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredMedia.map((file) => (
            <div 
              key={file.id} 
              onClick={() => setSelectedFile(file)}
              className={`group border rounded-xl overflow-hidden bg-white transition cursor-pointer relative ${selectedFile?.id === file.id ? 'border-primary ring-2 ring-primary/20' : 'border-gray-200 hover:border-primary'}`}
            >
              <div className="h-32 bg-gray-50 flex items-center justify-center border-b border-gray-100 relative">
                {file.mime_type?.startsWith('image/') ? (
                  <img src={file.file_url} alt={file.file_name} className="w-full h-full object-cover" />
                ) : (
                  <File className="w-12 h-12 text-gray-300" />
                )}
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-gray-900 truncate" title={file.file_name}>{file.file_name}</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-500 uppercase">{file.file_type || 'FILE'}</span>
                  <span className="text-xs text-gray-400">{(file.file_size / 1024).toFixed(1)} KB</span>
                </div>
              </div>
            </div>
          ))}
          {!filteredMedia.length && (
            <div className="col-span-full py-12 text-center text-gray-500">No media found.</div>
          )}
        </div>
      </div>

      {/* Sidebar for Metadata */}
      {selectedFile && (
        <div className="w-full lg:w-80 bg-white border border-gray-200 rounded-xl p-5 shadow-sm h-fit sticky top-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-gray-900">File Details</h3>
            <button onClick={() => setSelectedFile(null)} className="text-gray-400 hover:text-gray-900"><X className="w-4 h-4" /></button>
          </div>
          
          <div className="w-full h-40 bg-gray-100 rounded-lg flex items-center justify-center mb-4 overflow-hidden border border-gray-200">
            {selectedFile.mime_type?.startsWith('image/') ? (
              <img src={selectedFile.file_url} className="w-full h-full object-cover" />
            ) : <File className="w-16 h-16 text-gray-300" />}
          </div>
          
          <div className="space-y-3 text-sm">
            <div>
              <div className="text-xs text-gray-500 font-medium">Name</div>
              <div className="font-medium truncate break-all" title={selectedFile.file_name}>{selectedFile.file_name}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Type</div>
              <div className="uppercase">{selectedFile.mime_type}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Size</div>
              <div>{(selectedFile.file_size / 1024).toFixed(2)} KB</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 font-medium">Uploaded</div>
              <div>{new Date(selectedFile.created_at).toLocaleString()}</div>
            </div>
            
            <div className="pt-4 border-t border-gray-100 space-y-2">
              <Button variant="outline" className="w-full flex items-center justify-center gap-2" onClick={() => copyUrl(selectedFile.file_url)}>
                <Copy className="w-4 h-4" /> Copy URL
              </Button>
              <Button variant="outline" className="w-full flex items-center justify-center gap-2" onClick={() => replaceInputRef.current?.click()} disabled={isUploading}>
                <RefreshCw className="w-4 h-4" /> Replace File
              </Button>
              <input type="file" ref={replaceInputRef} className="hidden" onChange={e => e.target.files?.[0] && handleReplace(e.target.files[0])} />
              
              <Button variant="destructive" className="w-full flex items-center justify-center gap-2 mt-4" onClick={() => handleDelete(selectedFile)}>
                <Trash2 className="w-4 h-4" /> Delete File
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Upload to Media Library</h3>
              <button onClick={() => !isUploading && setShowUploadModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div 
              className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors ${dragActive ? 'border-primary bg-blue-50' : 'border-gray-300 hover:bg-gray-50'}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <UploadCloud className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-primary' : 'text-gray-400'}`} />
              <p className="text-gray-700 font-medium mb-1">Drag and drop files here</p>
              <p className="text-sm text-gray-500 mb-6">or</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
              />
              <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                {isUploading ? 'Uploading...' : 'Browse Files'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
