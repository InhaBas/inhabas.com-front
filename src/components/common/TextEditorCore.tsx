import colorSyntax from '@toast-ui/editor-plugin-color-syntax';
import { Editor } from '@toast-ui/react-editor';
import { forwardRef, type KeyboardEvent, useEffect, useId, useRef } from 'react';
import '@toast-ui/editor/dist/i18n/ko-kr';
import 'tui-color-picker/dist/tui-color-picker.css';
import '@toast-ui/editor/dist/toastui-editor.css';
import '@toast-ui/editor-plugin-color-syntax/dist/toastui-editor-plugin-color-syntax.css';

import { useMediaQuery } from '@/hooks/useMediaQuery';
import '@/styles/text-editor.css';

const COLOR_PRESET = [
  '#333333',
  '#666666',
  '#FFFFFF',
  '#EE2323',
  '#F89009',
  '#009A87',
  '#006DD7',
  '#8A3DB6',
];

const TOOLBAR_ITEMS = [
  ['heading', 'bold', 'italic', 'strike'],
  ['hr', 'quote'],
  ['ul', 'ol', 'task', 'indent', 'outdent'],
  ['table', 'image', 'link'],
  ['code', 'codeblock'],
];

interface TextEditorCoreProps {
  label: string;
  initialContent?: string;
}

// Toast UI 편집기 본체. 메인 묶음에 들어가지 않도록 TextEditor가 동적으로만 불러온다
const TextEditorCore = forwardRef<Editor, TextEditorCoreProps>(({ label, initialContent }, ref) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canLeave = useRef(false);
  const helpId = useId();
  // 좁은 화면에서는 쓰는 칸과 미리보기를 나란히 두지 않고 탭으로 오간다
  const isNarrow = useMediaQuery('(max-width: 767px)');

  useEffect(() => {
    wrapperRef.current?.querySelectorAll('[contenteditable="true"]').forEach((field) => {
      field.setAttribute('aria-label', label);
      field.setAttribute('aria-describedby', helpId);
    });
  }, [label, helpId]);

  // 편집기에서 Tab은 들여쓰기라 키보드만 쓰면 나갈 수 없다. Esc 바로 뒤의 Tab은 편집기가 받기 전에 가로채 옆 칸으로 보낸다
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Tab' && canLeave.current) event.stopPropagation();
    // Shift+Tab으로 나가려고 Shift를 먼저 누르는 것은 다른 키를 누른 것으로 치지 않는다
    if (event.key !== 'Shift') canLeave.current = event.key === 'Escape';
  };

  return (
    <div ref={wrapperRef} className="text-editor" onKeyDownCapture={handleKeyDown}>
      <Editor
        ref={ref}
        height="500px"
        previewStyle={isNarrow ? 'tab' : 'vertical'}
        language="ko-KR"
        initialEditType="markdown"
        initialValue={initialContent}
        autofocus={false}
        toolbarItems={TOOLBAR_ITEMS}
        usageStatistics={false} // 통계 수집 거부
        plugins={[[colorSyntax, { preset: COLOR_PRESET }]]}
      />
      <p id={helpId} className="mt-2 hidden text-caption text-muted-foreground md:block">
        키보드로 나가려면 Esc를 누른 뒤 Tab을 누르세요.
      </p>
    </div>
  );
});

TextEditorCore.displayName = 'TextEditorCore';

export default TextEditorCore;
