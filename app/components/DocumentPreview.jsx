'use client'

import { useState } from 'react'
import { Eye, Download, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function DocumentPreview({ url, type, name }) {
  const [isOpen, setIsOpen] = useState(false)
  
  const isImage = type?.includes('image') || url?.match(/\.(jpeg|jpg|gif|png|webp)$/i)
  const isPdf = type?.includes('pdf') || url?.match(/\.pdf$/i)

  // If it's not a previewable format, just act as a download button
  if (!isImage && !isPdf) {
    return (
      <Button variant="outline" size="sm" asChild>
        <a href={url} download={name}>
          <Download className="w-4 h-4 mr-2" /> Download
        </a>
      </Button>
    )
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <Eye className="w-4 h-4 mr-2" /> Preview
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/80 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
              <div>
                <h3 className="font-bold text-gray-900 line-clamp-1">{name}</h3>
                <p className="text-xs text-gray-500">Preview Mode</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="default" size="sm" asChild>
                  <a href={url} download={name}>
                    <Download className="w-4 h-4 mr-2" /> Download File
                  </a>
                </Button>
                <button onClick={() => setIsOpen(false)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 bg-gray-100 relative overflow-hidden flex items-center justify-center p-4">
              {isImage && (
                <img src={url} alt={name} className="max-w-full max-h-full object-contain shadow-md" />
              )}
              {isPdf && (
                <iframe src={`${url}#toolbar=0`} className="w-full h-full border-none shadow-md" title={name} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}