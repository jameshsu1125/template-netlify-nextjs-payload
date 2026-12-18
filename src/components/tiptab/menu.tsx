import { Toggle } from '@/components/ui/toggle';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Context } from '@/settings/constant';
import { ActionType } from '@/settings/type';
import { useEditorState, type Editor } from '@tiptap/react';
import { memo, useCallback, useContext, useEffect, useRef } from 'react';
import { AiOutlineEnter } from 'react-icons/ai';
import { BiCodeBlock } from 'react-icons/bi';
import { BsTypeH1, BsTypeH2, BsTypeH3, BsTypeH4 } from 'react-icons/bs';
import { FaBold, FaCode, FaImage, FaItalic, FaParagraph, FaStrikethrough } from 'react-icons/fa6';
import { GoHorizontalRule, GoListOrdered } from 'react-icons/go';
import { GrBlockQuote } from 'react-icons/gr';
import { LuRedo2, LuUndo2 } from 'react-icons/lu';
import { MdFormatListBulleted } from 'react-icons/md';
import { TbClearFormatting } from 'react-icons/tb';
import { VscClearAll } from 'react-icons/vsc';
import Album from '../album';
import './index.less';

/** 工具列按鈕：active 時以 Toggle 的 pressed 樣式顯示（取代舊版 .is-active） */
const Tool = ({
  tip,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  tip: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      {/* span 讓 disabled 的按鈕也能顯示 tooltip */}
      <span tabIndex={-1}>
        <Toggle
          aria-label={tip}
          pressed={active}
          disabled={disabled}
          onPressedChange={() => onClick()}
          className='data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'
        >
          {children}
        </Toggle>
      </span>
    </TooltipTrigger>
    <TooltipContent>{tip}</TooltipContent>
  </Tooltip>
);

const ModalTitle = 'Album';

const MenuBar = memo(({ editor }: { editor: Editor }) => {
  const [context, setContext] = useContext(Context);
  const { copiedText } = context[ActionType.Album];
  const { enabled, title, onClose } = context[ActionType.Modal];
  const copiedTextRef = useRef(copiedText);

  useEffect(() => {
    copiedTextRef.current = copiedText;
  }, [copiedText]);

  useEffect(() => {
    if (ModalTitle === title && !enabled) {
      onClose?.();
    }
  }, [enabled, title, onClose]);

  const editorState = useEditorState({
    editor,
    selector: (ctx) => {
      return {
        isBold: ctx.editor.isActive('bold') ?? false,
        canBold: ctx.editor.can().chain().toggleBold().run() ?? false,
        isItalic: ctx.editor.isActive('italic') ?? false,
        canItalic: ctx.editor.can().chain().toggleItalic().run() ?? false,
        isStrike: ctx.editor.isActive('strike') ?? false,
        canStrike: ctx.editor.can().chain().toggleStrike().run() ?? false,
        isCode: ctx.editor.isActive('code') ?? false,
        canCode: ctx.editor.can().chain().toggleCode().run() ?? false,
        canClearMarks: ctx.editor.can().chain().unsetAllMarks().run() ?? false,
        isParagraph: ctx.editor.isActive('paragraph') ?? false,
        isHeading1: ctx.editor.isActive('heading', { level: 1 }) ?? false,
        isHeading2: ctx.editor.isActive('heading', { level: 2 }) ?? false,
        isHeading3: ctx.editor.isActive('heading', { level: 3 }) ?? false,
        isHeading4: ctx.editor.isActive('heading', { level: 4 }) ?? false,
        isBulletList: ctx.editor.isActive('bulletList') ?? false,
        isOrderedList: ctx.editor.isActive('orderedList') ?? false,
        isCodeBlock: ctx.editor.isActive('codeBlock') ?? false,
        isBlockquote: ctx.editor.isActive('blockquote') ?? false,
        canUndo: ctx.editor.can().chain().undo().run() ?? false,
        canRedo: ctx.editor.can().chain().redo().run() ?? false,
      };
    },
  });

  const addImage = useCallback(() => {
    // forget the last pick, so closing the modal without one inserts nothing
    copiedTextRef.current = '';
    setContext({ type: ActionType.Album, state: { copiedText: '' } });
    setContext({
      type: ActionType.Modal,
      state: {
        enabled: true,
        title: ModalTitle,
        body: <Album mode='picker' />,
        onClose: () => {
          if (!copiedTextRef.current) return;
          editor.chain().focus().setImage({ src: copiedTextRef.current }).run();
          copiedTextRef.current = '';
        },
      },
    });
  }, [editor, setContext]);

  return (
    <div className='bg-background flex flex-wrap gap-1 rounded-lg border p-1'>
      <Tool
        tip='粗體'
        active={editorState.isBold}
        disabled={!editorState.canBold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <FaBold />
      </Tool>
      <Tool
        tip='斜體'
        active={editorState.isItalic}
        disabled={!editorState.canItalic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <FaItalic />
      </Tool>
      <Tool
        tip='刪除線'
        active={editorState.isStrike}
        disabled={!editorState.canStrike}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <FaStrikethrough />
      </Tool>
      <Tool
        tip='程式碼'
        active={editorState.isCode}
        disabled={!editorState.canCode}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <FaCode />
      </Tool>
      <Tool tip='清除標記' onClick={() => editor.chain().focus().unsetAllMarks().run()}>
        <TbClearFormatting />
      </Tool>
      <Tool tip='清除節點' onClick={() => editor.chain().focus().clearNodes().run()}>
        <VscClearAll />
      </Tool>
      <Tool
        tip='段落'
        active={editorState.isParagraph}
        onClick={() => editor.chain().focus().setParagraph().run()}
      >
        <FaParagraph />
      </Tool>
      <Tool
        tip='標題 1'
        active={editorState.isHeading1}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <BsTypeH1 />
      </Tool>
      <Tool
        tip='標題 2'
        active={editorState.isHeading2}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <BsTypeH2 />
      </Tool>
      <Tool
        tip='標題 3'
        active={editorState.isHeading3}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <BsTypeH3 />
      </Tool>
      <Tool
        tip='標題 4'
        active={editorState.isHeading4}
        onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
      >
        <BsTypeH4 />
      </Tool>
      <Tool
        tip='項目清單'
        active={editorState.isBulletList}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <MdFormatListBulleted />
      </Tool>
      <Tool
        tip='有序清單'
        active={editorState.isOrderedList}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <GoListOrdered />
      </Tool>
      <Tool
        tip='程式區塊'
        active={editorState.isCodeBlock}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <BiCodeBlock />
      </Tool>
      <Tool
        tip='引用區塊'
        active={editorState.isBlockquote}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <GrBlockQuote />
      </Tool>
      <Tool tip='水平線' onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <GoHorizontalRule />
      </Tool>
      <Tool tip='換行' onClick={() => editor.chain().focus().setHardBreak().run()}>
        <AiOutlineEnter />
      </Tool>
      <Tool tip='新增圖片' onClick={addImage}>
        <FaImage />
      </Tool>
      <Tool
        tip='復原'
        disabled={!editorState.canUndo}
        onClick={() => editor.chain().focus().undo().run()}
      >
        <LuUndo2 />
      </Tool>
      <Tool
        tip='重做'
        disabled={!editorState.canRedo}
        onClick={() => editor.chain().focus().redo().run()}
      >
        <LuRedo2 />
      </Tool>
    </div>
  );
});
export default MenuBar;
