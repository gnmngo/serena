'use client';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { 
  Bold, Italic, Underline as UnderlineIcon, List, ListOrdered, 
  Quote, Undo, Redo, Link as LinkIcon, Image as ImageIcon,
  Heading1, Heading2, Table as TableIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const MenuBar = ({ editor }) => {
  if (!editor) return null;

  const addImage = () => {
    const url = window.prompt('URL');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const addLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);
    
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 bg-gray-50/50 rounded-t-xl">
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleBold().run()} className={`p-1.5 h-8 w-8 ${editor.isActive('bold') ? 'bg-gray-200' : ''}`}>
        <Bold className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleItalic().run()} className={`p-1.5 h-8 w-8 ${editor.isActive('italic') ? 'bg-gray-200' : ''}`}>
        <Italic className="w-4 h-4" />
      </Button>
      
      <div className="w-px h-6 bg-gray-300 mx-1"></div>
      
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={`p-1.5 h-8 w-8 ${editor.isActive('heading', { level: 1 }) ? 'bg-gray-200' : ''}`}>
        <Heading1 className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`p-1.5 h-8 w-8 ${editor.isActive('heading', { level: 2 }) ? 'bg-gray-200' : ''}`}>
        <Heading2 className="w-4 h-4" />
      </Button>
      
      <div className="w-px h-6 bg-gray-300 mx-1"></div>
      
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleBulletList().run()} className={`p-1.5 h-8 w-8 ${editor.isActive('bulletList') ? 'bg-gray-200' : ''}`}>
        <List className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`p-1.5 h-8 w-8 ${editor.isActive('orderedList') ? 'bg-gray-200' : ''}`}>
        <ListOrdered className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={`p-1.5 h-8 w-8 ${editor.isActive('blockquote') ? 'bg-gray-200' : ''}`}>
        <Quote className="w-4 h-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <Button type="button" variant="ghost" size="sm" onClick={addLink} className={`p-1.5 h-8 w-8 ${editor.isActive('link') ? 'bg-gray-200' : ''}`}>
        <LinkIcon className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={addImage} className="p-1.5 h-8 w-8">
        <ImageIcon className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} className="p-1.5 h-8 w-8">
        <TableIcon className="w-4 h-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 mx-1 ml-auto"></div>

      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} className="p-1.5 h-8 w-8">
        <Undo className="w-4 h-4" />
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} className="p-1.5 h-8 w-8">
        <Redo className="w-4 h-4" />
      </Button>
    </div>
  );
};

import { useEffect, useRef } from 'react';

export function RichTextEditor({ content, onChange, onAutoSave }) {
  const [isDirty, setIsDirty] = useState(false);
  const contentRef = useRef(content);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: content || '',
    editorProps: {
      attributes: {
        className: 'prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[300px] p-4 bg-white rounded-b-xl',
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
      contentRef.current = html;
      setIsDirty(true);
    },
  });

  // Auto-save every 30 seconds if dirty
  useEffect(() => {
    if (!onAutoSave) return;
    
    const interval = setInterval(() => {
      if (isDirty) {
        onAutoSave(contentRef.current);
        setIsDirty(false);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isDirty, onAutoSave]);

  // Warn on unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  return (
    <div className="border border-gray-200 rounded-xl shadow-sm overflow-hidden bg-white flex flex-col relative">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} className="flex-1 overflow-y-auto" />
      {onAutoSave && (
        <div className="absolute bottom-2 right-2 text-xs text-gray-400 pointer-events-none">
          {isDirty ? 'Unsaved changes...' : 'Saved'}
        </div>
      )}
    </div>
  );
}
