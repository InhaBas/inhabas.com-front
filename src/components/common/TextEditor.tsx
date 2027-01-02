import { forwardRef, useImperativeHandle, useRef, useState } from 'react';

import LazyFallback from '@/components/common/LazyFallback';
import { useLazyModule } from '@/hooks/useLazyModule';

import type { Editor } from '@toast-ui/react-editor';

const loadEditor = () => import('./TextEditorCore');

interface TextEditorProps {
  initialContent?: string;
  // 열자마자 커서를 둔다. 편집기가 화면 아래쪽에 있으면 꺼서 화면이 밀려 내려가지 않게 한다
  autoFocus?: boolean;
}

export interface TextEditorHandle {
  getInstance: () => Pick<ReturnType<Editor['getInstance']>, 'getMarkdown' | 'setMarkdown'>;
}

// 글 편집기. 편집기 코드는 이 부품이 처음 그려질 때 내려받는다
const TextEditor = forwardRef<TextEditorHandle, TextEditorProps>(
  ({ initialContent, autoFocus = true }, ref) => {
    const { loaded, failed } = useLazyModule(loadEditor);
    const editorRef = useRef<Editor>(null);

    // 편집기를 내려받기 전에 부르는 화면이 읽고 쓰는 내용. 편집기는 이 내용으로 시작한다
    const [pendingContent, setPendingContent] = useState(initialContent ?? '');

    useImperativeHandle(
      ref,
      () => ({
        getInstance: () =>
          editorRef.current?.getInstance() ?? {
            getMarkdown: () => pendingContent,
            setMarkdown: setPendingContent,
          },
      }),
      [pendingContent],
    );

    if (!loaded) {
      return (
        <div className="grid h-125 w-full place-items-center">
          <LazyFallback label="글 편집기를" failed={failed} />
        </div>
      );
    }

    const EditorCore = loaded.default;
    return <EditorCore ref={editorRef} initialContent={pendingContent} autoFocus={autoFocus} />;
  },
);

TextEditor.displayName = 'TextEditor';

export default TextEditor;
