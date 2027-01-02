import colorSyntax from '@toast-ui/editor-plugin-color-syntax';
import { Editor } from '@toast-ui/react-editor';
import { forwardRef } from 'react';
import 'tui-color-picker/dist/tui-color-picker.css';
import '@toast-ui/editor/dist/toastui-editor.css';
import '@toast-ui/editor-plugin-color-syntax/dist/toastui-editor-plugin-color-syntax.css';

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
  initialContent?: string;
  autoFocus: boolean;
}

// Toast UI 편집기 본체. 메인 묶음에 들어가지 않도록 TextEditor가 동적으로만 불러온다
const TextEditorCore = forwardRef<Editor, TextEditorCoreProps>(
  ({ initialContent, autoFocus }, ref) => (
    <div className="text-editor">
      <Editor
        ref={ref}
        height="500px"
        previewStyle="vertical"
        initialEditType="markdown"
        initialValue={initialContent}
        autofocus={autoFocus}
        toolbarItems={TOOLBAR_ITEMS}
        usageStatistics={false} // 통계 수집 거부
        plugins={[[colorSyntax, { preset: COLOR_PRESET }]]}
      />
    </div>
  ),
);

TextEditorCore.displayName = 'TextEditorCore';

export default TextEditorCore;
