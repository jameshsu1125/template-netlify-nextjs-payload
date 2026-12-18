import { TextStyle } from '@tiptap/extension-text-style';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Button } from '@/components/ui/button';
import './index.less';
import MenuBar from './menu';
import { FaRegSave } from 'react-icons/fa';
import { useEffect } from 'react';
import Image from '@tiptap/extension-image';

const extensions = [
  TextStyle,
  StarterKit,
  Image.configure({
    inline: true,
    resize: {
      enabled: true,
      alwaysPreserveAspectRatio: true,
    },
  }),
];

export default ({ onSave, html }: { onSave: (html: string) => void; html: string }) => {
  const editor = useEditor({
    extensions,
    content: html,
  });

  useEffect(() => {
    if (editor && html !== editor.getHTML()) {
      editor.commands.setContent(html);
    }
  }, [html, editor]);

  return (
    <div className='bg-muted rounded-lg p-5'>
      <div className='flex w-full flex-col gap-2'>
        <div className='flex flex-col'>
          <MenuBar editor={editor} />
        </div>
        <div className='bg-background rounded-lg border p-5'>
          <EditorContent
            editor={editor}
            className='prose dark:prose-invert max-w-none [&_div]:min-h-44 [&_div]:outline-none'
          />
        </div>
        <div className='flex w-full justify-end'>
          <Button onClick={() => onSave(editor?.getHTML() || '')}>
            <FaRegSave /> 儲存
          </Button>
        </div>
      </div>
    </div>
  );
};
